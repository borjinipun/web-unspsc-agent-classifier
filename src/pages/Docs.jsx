export default function Docs() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">API Documentation</h1>
        <p className="text-gray-600">
          Integrate the UNSPSC AI Classifier into your application.
        </p>
      </div>

      <div className="card p-6">
        <h2 className="font-semibold text-gray-900 mb-4">Base URL</h2>
        <p className="text-sm font-mono text-gray-700 mb-4">
          https://api.unspscai.com/v1
        </p>

        <h3 className="font-medium text-gray-900 mb-2">Authentication</h3>
        <p className="text-sm text-gray-600 mb-3">
          Use a bearer token with your API key:
        </p>
        <pre className="bg-gray-100 p-4 rounded text-sm font-mono overflow-x-auto mb-4">
          Authorization: Bearer usp_abc123def456
        </pre>

        <h3 className="font-medium text-gray-900 mb-2">Endpoints</h3>
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-gray-200">
              <th className="py-2 px-4 font-semibold text-gray-600">Method</th>
              <th className="py-2 px-4 font-semibold text-gray-600">Endpoint</th>
              <th className="py-2 px-4 font-semibold text-gray-600">Description</th>
            </tr>
          </thead>
          <tbody>
            <tr className="border-b border-gray-100">
              <td className="py-2 px-4 font-mono text-xs text-unspsc-600">POST</td>
              <td className="py-2 px-4 font-mono text-sm">/v1/classify</td>
              <td className="py-2 px-4 text-gray-700">Single item classification</td>
            </tr>
            <tr className="border-b border-gray-100">
              <td className="py-2 px-4 font-mono text-xs text-unspsc-600">POST</td>
              <td className="py-2 px-4 font-mono text-sm">/v1/classify/batch</td>
              <td className="py-2 px-4 text-gray-700">Batch classification (max 50)</td>
            </tr>
            <tr className="border-b border-gray-100">
              <td className="py-2 px-4 font-mono text-xs text-unspsc-600">POST</td>
              <td className="py-2 px-4 font-mono text-sm">/v1/classify/bulk</td>
              <td className="py-2 px-4 text-gray-700">Async bulk CSV classification</td>
            </tr>
            <tr className="border-b border-gray-100">
              <td className="py-2 px-4 font-mono text-xs text-unspsc-600">GET</td>
              <td className="py-2 px-4 font-mono text-sm">{"/v1/jobs/{id}"}</td>
              <td className="py-2 px-4 text-gray-700">Poll bulk job status</td>
            </tr>
            <tr className="border-b border-gray-100">
              <td className="py-2 px-4 font-mono text-xs text-unspsc-600">GET</td>
              <td className="py-2 px-4 font-mono text-sm">/v1/usage</td>
              <td className="py-2 px-4 text-gray-700">Usage summary vs plan limit</td>
            </tr>
          </tbody>
        </table>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="card p-6">
          <h3 className="font-semibold text-gray-900 mb-3">cURL example</h3>
          <pre className="bg-gray-100 p-4 rounded text-sm font-mono overflow-x-auto">
curl -X POST https://api.unspscai.com/v1/classify \\
  -H "Authorization: Bearer usp_abc123" \\
  -H "Content-Type: application/json" \\
  -d '{{"description": "Industrial centrifugal pump, 3HP"}}'
          </pre>
        </div>
        <div className="card p-6">
          <h3 className="font-semibold text-gray-900 mb-3">Python example</h3>
          <pre className="bg-gray-100 p-4 rounded text-sm font-mono overflow-x-auto">
import requests

resp = requests.post(
  "https://api.unspscai.com/v1/classify",
  headers={{"Authorization": "Bearer usp_abc123"}},
  json={{"description": "Industrial centrifugal pump, 3HP"}},
)
print(resp.json())
          </pre>
        </div>
      </div>

      <div className="card p-6 bg-unspsc-50 border-unspsc-100">
        <h3 className="font-semibold text-unspsc-800 mb-3">Interactive API Explorer</h3>
        <p className="text-sm text-unspsc-700 mb-3">
          Try the API directly in your browser with Swagger UI:
        </p>
        <a
          href="https://api.unspscai.com/docs"
          target="_blank"
          rel="noopener noreferrer"
          className="text-unspsc-600 font-medium hover:underline"
        >
          Open Swagger UI →
        </a>
      </div>
    </div>
  );
}
