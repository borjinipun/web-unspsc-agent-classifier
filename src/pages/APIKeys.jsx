import { useState, useEffect } from "react";
import { apiKeys } from "../services/api";
import { Copy, Plus, Trash2 } from "lucide-react";

export default function APIKeys() {
  const [keys, setKeys] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newKey, setNewKey] = useState(null);
  const [name, setName] = useState("");
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    loadKeys();
  }, []);

  const loadKeys = async () => {
    try {
      const res = await apiKeys.list();
      setKeys(res.data);
    } catch {
      setKeys([]);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setCreating(true);
    try {
      const res = await apiKeys.create(name || undefined);
      setNewKey(res.data.raw_key);
      setKeys((prev) => [...prev, res.data]);
      setName("");
    } catch (err) {
      alert(err.response?.data?.detail || "Failed to create key");
    } finally {
      setCreating(false);
    }
  };

  const handleRevoke = async (id) => {
    if (!window.confirm("Revoke this API key?")) return;
    try {
      await apiKeys.revoke(id);
      setKeys((prev) => prev.filter((k) => k.id !== id));
    } catch (err) {
      alert(err.response?.data?.detail || "Failed to revoke key");
    }
  };

  const copyKey = (key) => {
    navigator.clipboard.writeText(key);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">API Keys</h1>
        <p className="text-gray-600">
          Manage your API keys for programmatic access to the classification API.
        </p>
      </div>

      <form onSubmit={handleCreate} className="card space-y-4 p-6 max-w-md">
        <h3 className="font-semibold text-gray-900">Create new API key</h3>
        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-700">
            Key name (optional)
          </label>
          <input
            type="text"
            className="input"
            placeholder="e.g. Production key"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>
        <button
          type="submit"
          disabled={creating}
          className="btn btn-primary w-full"
        >
          {creating ? "Creating..." : "Create key"}
        </button>
      </form>

      {newKey && (
        <div className="card p-6 border-green-200 bg-green-50">
          <h3 className="font-semibold text-green-900 mb-2">
            New API key created (shown once)
          </h3>
          <div className="flex items-center gap-2 mb-4">
            <code className="flex-1 font-mono text-sm bg-white p-2 rounded border border-gray-200">
              {newKey}
            </code>
            <button
              onClick={() => copyKey(newKey)}
              className="btn btn-outline text-sm"
            >
              <Copy className="w-4 h-4" /> Copy
            </button>
          </div>
          <p className="text-xs text-green-600">
            Store this key securely. It won't be shown again.
          </p>
        </div>
      )}

      <div className="card overflow-hidden">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-gray-200">
              <th className="py-3 px-4 text-sm font-semibold text-gray-600">
                Name / Prefix
              </th>
              <th className="py-3 px-4 text-sm font-semibold text-gray-600">
                Created
              </th>
              <th className="py-3 px-4 text-sm font-semibold text-gray-600">
                Last used
              </th>
              <th className="py-3 px-4 text-sm font-semibold text-gray-600 text-right">
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={4} className="py-8 text-center text-gray-500">
                  Loading keys...
                </td>
              </tr>
            ) : keys.length === 0 ? (
              <tr>
                <td colSpan={4} className="py-8 text-center text-gray-500">
                  No API keys yet. Create one above.
                </td>
              </tr>
            ) : (
              keys.map((key) => (
                <tr key={key.id} className="border-b border-gray-100">
                  <td className="py-4 px-4">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded bg-gray-100 flex items-center justify-center text-gray-600 text-sm font-mono">
                        {key.key_prefix?.slice(0, 4)}
                      </div>
                      <div>
                        <div className="text-sm font-medium text-gray-900">
                          {key.name || "Unnamed key"}
                        </div>
                        <div className="text-xs text-gray-500 font-mono">
                          {key.key_prefix}…
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-4 text-sm text-gray-500">
                    {key.created_at ? new Date(key.created_at).toLocaleDateString() : "—"}
                  </td>
                  <td className="py-4 px-4 text-sm text-gray-500">
                    {key.last_used_at ? new Date(key.last_used_at).toLocaleDateString() : "Never"}
                  </td>
                  <td className="py-4 px-4 text-right">
                    <button
                      onClick={() => handleRevoke(key.id)}
                      className="btn btn-danger text-sm p-1.5"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
