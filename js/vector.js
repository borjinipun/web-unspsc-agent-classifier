// vector.js
import { pipeline } from '@xenova/transformers';
import { appendTrace } from './ui.js';
import { getAllCommodities } from './unspsc.js';

let embedder = null;
let index = []; // Array of { code, title, path, embedding, fullText }
let embeddingsReady = false;
const INDEXEDDB_NAME = 'UNSPSCVectorIndex';
const INDEXEDDB_STORE = 'commodities';
const EMBEDDING_DIM = 384; // all-MiniLM-L6-v2 output dimension

export async function initVectorEngine() {
    if (embedder) return true;

    try {
        appendTrace("Initializing Embedding Engine (all-MiniLM-L6-v2)...");
        embedder = await pipeline('feature-extraction', 'Xenova/all-MiniLM-L6-v2');
        appendTrace("Embedding Engine ready.", "success");
        return true;
    } catch (e) {
        appendTrace(`Failed to load Embedding Engine: ${e.message}`, "error");
        console.error(e);
        return false;
    }
}

async function openIndexedDB() {
    return new Promise((resolve, reject) => {
        const req = indexedDB.open(INDEXEDDB_NAME, 1);
        req.onupgradeneeded = (e) => {
            const db = e.target.result;
            if (!db.objectStoreNames.contains(INDEXEDDB_STORE)) {
                const store = db.createObjectStore(INDEXEDDB_STORE, { keyPath: 'code' });
                store.createIndex('embedding', 'embedding', { unique: false });
            }
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
    });
}

async function loadIndexFromIndexedDB() {
    try {
        const db = await openIndexedDB();
        const tx = db.transaction(INDEXEDDB_STORE, 'readonly');
        const store = tx.objectStore(INDEXEDDB_STORE);
        const items = await new Promise((resolve, reject) => {
            const req = store.getAll();
            req.onsuccess = () => resolve(req.result);
            req.onerror = () => reject(req.error);
        });
        db.close();
        if (items && items.length > 0) {
            index = items;
            appendTrace(`Loaded ${index.length} indexed commodities from IndexedDB.`, "success");
            return true;
        }
        return false;
    } catch (e) {
        appendTrace(`IndexedDB load failed: ${e.message}. Will rebuild index.`, "warning");
        return false;
    }
}

async function saveIndexToIndexedDB(items) {
    try {
        const db = await openIndexedDB();
        const tx = db.transaction(INDEXEDDB_STORE, 'readwrite');
        const store = tx.objectStore(INDEXEDDB_STORE);
        // Clear existing
        store.clear();
        // Batch insert
        for (const item of items) {
            store.put(item);
        }
        await new Promise((resolve, reject) => {
            tx.oncomplete = resolve;
            tx.onerror = () => reject(tx.error);
        });
        db.close();
        appendTrace(`Saved ${items.length} commodities to IndexedDB.`, "success");
    } catch (e) {
        appendTrace(`IndexedDB save failed: ${e.message}. Index will not persist.`, "warning");
    }
}

function cosineSimilarity(v1, v2) {
    let dot = 0;
    let m1 = 0;
    let m2 = 0;
    for (let i = 0; i < v1.length; i++) {
        dot += v1[i] * v2[i];
        m1 += v1[i] * v1[i];
        m2 += v2[i] * v2[i];
    }
    const denom = Math.sqrt(m1) * Math.sqrt(m2);
    return denom === 0 ? 0 : dot / denom;
}

export async function prepareIndex() {
    if (index.length > 0 && embeddingsReady) return;

    // Try loading from IndexedDB first
    const cached = await loadIndexFromIndexedDB();
    if (cached) {
        embeddingsReady = true;
        return;
    }

    appendTrace("Flattening UNSPSC hierarchy for vector search...");
    const commodities = getAllCommodities();

    if (!embedder) await initVectorEngine();

    // Compute embeddings in batches to avoid blocking the UI
    const BATCH_SIZE = 64;
    const texts = commodities.map(c => c.fullText);

    appendTrace(`Computing embeddings for ${texts.length} commodities (this may take a while)...`);

    for (let i = 0; i < texts.length; i += BATCH_SIZE) {
        const batch = texts.slice(i, i + BATCH_SIZE);
        const embeddings = await embedder(batch, { pooling: 'mean', normalize: true });
        const embArray = Array.isArray(embeddings) ? embeddings : [embeddings];

        for (let j = 0; j < embArray.length; j++) {
            const idx = i + j;
            if (idx < commodities.length) {
                const data = embeddings.data || embArray[j].data;
                const values = Array.from(new Float32Array(data));
                commodities[idx].embedding = values;
            }
        }

        const progress = Math.min(100, ((i + BATCH_SIZE) / texts.length) * 100);
        appendTrace(`Embedding progress: ${Math.round(progress)}% (${idx + 1}/${texts.length})`, "info");
    }

    index = commodities;
    embeddingsReady = true;

    // Persist to IndexedDB (embeddings are Float32Arrays, convert to plain arrays)
    const serializable = index.map(item => ({
        ...item,
        embedding: item.embedding ? Array.from(item.embedding) : null,
    }));
    await saveIndexToIndexedDB(serializable);

    appendTrace(`Indexed ${index.length} commodities with embeddings.`, "success");
}

export async function searchCandidates(query, k = 30, parentCode = null) {
    if (!embedder) await initVectorEngine();

    if (!embeddingsReady || index.length === 0) {
        await prepareIndex();
    }

    let subIndex = index;
    if (parentCode) {
        const prefix = parentCode.replace(/0+$/, '');
        subIndex = index.filter(item => item.code.startsWith(prefix));
        appendTrace(`Searching within subtree ${parentCode} (${subIndex.length} items)...`);
    }

    appendTrace(`Searching top ${k} candidates for: "${query.substring(0, 50)}..."`);

    // Compute query embedding
    const queryEmb = await embedder([query], { pooling: 'mean', normalize: true });
    const queryVec = Array.from(new Float32Array(queryEmb.data));

    // Score by cosine similarity + keyword bonus
    const cleanQuery = query.toLowerCase().replace(/[^a-z0-9]/g, ' ');
    const words = cleanQuery.split(/\s+/).filter(w => w.length > 1);

    const scored = subIndex.map(item => {
        let score = 0;

        // Cosine similarity (primary signal)
        if (item.embedding) {
            score += cosineSimilarity(queryVec, item.embedding) * 10;
        }

        // Keyword bonus (secondary signal for exact term matches)
        const text = item.fullText.toLowerCase();
        const cleanText = text.replace(/[^a-z0-9]/g, ' ');
        words.forEach(word => {
            if (text.includes(word) || cleanText.includes(word)) {
                score += 1;
                if (item.title.toLowerCase().includes(word)) score += 3;
            }
        });

        if (item.title.toLowerCase() === cleanQuery) score += 10;

        return { ...item, score };
    });

    // Sort and take top K
    const topK = scored
        .sort((a, b) => b.score - a.score)
        .slice(0, k);

    appendTrace(`Found ${topK.length} relevant candidates.`, "success");
    return topK;
}

export function isEmbeddingsReady() {
    return embeddingsReady;
}

export function getIndexSize() {
    return index.length;
}
