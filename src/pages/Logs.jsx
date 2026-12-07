import { useState, useEffect } from "react";
import { FileText, Clock, Search } from "lucide-react";

export default function Logs() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    // In a full implementation, this would call a GET /v1/logs endpoint
    // For now, show sample data structure
    setLogs([]);
    setLoading(false);
  }, []);

  const filtered = logs.filter(
    (log) =>
      !search ||
      log.description?.toLowerCase().includes(search.toLowerCase()) ||
      log.unspsc_code?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Classification Logs</h1>
          <p className="text-gray-600">
            View recent classification requests and their results.
          </p>
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
          <input
            type="text"
            className="input pl-10"
            placeholder="Search logs..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="card overflow-hidden">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-gray-200 bg-gray-50">
              <th className="py-3 px-4 font-semibold text-gray-600">Time</th>
              <th className="py-3 px-4 font-semibold text-gray-600">Description</th>
              <th className="py-3 px-4 font-semibold text-gray-600">UNSPSC Code</th>
              <th className="py-3 px-4 font-semibold text-gray-600">Tier</th>
              <th className="py-3 px-4 font-semibold text-gray-600">Confidence</th>
              <th className="py-3 px-4 font-semibold text-gray-600">Latency</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={6} className="py-8 text-center text-gray-500">
                  Loading logs...
                </td>
              </tr>
            ) : filtered.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-8 text-center text-gray-500">
                  No logs yet. Start classifying to see activity here.
                </td>
              </tr>
            ) : (
              filtered.map((log, i) => (
                <tr key={i} className="border-b border-gray-100">
                  <td className="py-3 px-4 text-gray-500">
                    {new Date(log.created_at || Date.now()).toLocaleTimeString()}
                  </td>
                  <td className="py-3 px-4 text-gray-900 font-mono text-xs truncate max-w-xs">
                    {log.description || "—"}
                  </td>
                  <td className="py-3 px-4">
                    <span className="font-mono text-unspsc-600">
                      {log.unspsc_code || "—"}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <span className="px-2 py-0.5 rounded text-xs border">
                      {log.tier_used || "—"}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-gray-500">
                    {log.confidence ? (log.confidence * 100).toFixed(0) + "%" : "—"}
                  </td>
                  <td className="py-3 px-4 text-gray-500">
                    {log.latency_ms ? log.latency_ms + "ms" : "—"}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="rounded-md bg-blue-50 p-4 text-sm text-blue-800">
        <p className="font-medium">Logs endpoint coming soon</p>
        <p className="text-blue-700 mt-1">
          The backend /v1/logs endpoint is planned for Phase 2. This page shows
          the structure for when it's available.
        </p>
      </div>
    </div>
  );
}
