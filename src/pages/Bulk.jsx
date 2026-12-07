import { useState, useEffect, useRef } from "react";
import { classify } from "../services/api";
import { Upload, Clock, FileText, CheckCircle2, AlertCircle } from "lucide-react";

export default function Bulk() {
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [job, setJob] = useState(null);
  const [pollInterval, setPollInterval] = useState(null);
  const [statusMessage, setStatusMessage] = useState("");

  const handleFileChange = (e) => {
    if (e.target.files?.[0]) setFile(e.target.files[0]);
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) return;
    setUploading(true);
    setJob(null);
    setStatusMessage("");
    try {
      const res = await classify.bulk(file);
      setJob(res.data);
      startPolling(res.data.job_id);
    } catch (err) {
      alert(err.response?.data?.detail || "Upload failed");
      setUploading(false);
    }
  };

  const startPolling = (jobId) => {
    const interval = setInterval(async () => {
      try {
        const res = await classify.job(jobId);
        setJob(res.data);
        if (
          res.data.status === "completed" ||
          res.data.status === "completed_with_errors" ||
          res.data.status === "failed"
        ) {
          clearInterval(interval);
          setPollInterval(null);
          setUploading(false);
          setStatusMessage(
            res.data.status === "completed"
              ? "Bulk job completed successfully!"
              : `Bulk job finished with ${res.data.failed_rows} failed rows`
          );
        }
      } catch {
        // ignore polling errors
      }
    }, 3000);
    setPollInterval(interval);
  };

  useEffect(() => {
    return () => {
      if (pollInterval) clearInterval(pollInterval);
    };
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Bulk Upload</h1>
        <p className="text-gray-600">
          Upload a CSV file with a "description" column for async classification.
          Max 50,000 rows (Professional plan).
        </p>
      </div>

      <div className="card p-6">
        <form onSubmit={handleUpload} className="space-y-4">
          <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-unspsc-300 hover:bg-unspsc-50 transition-colors">
            <Upload className="w-8 h-8 mx-auto mb-3 text-gray-400" />
            <p className="text-sm font-medium text-gray-700">
              {file ? file.name : "Click to upload CSV"}
            </p>
            <p className="text-xs text-gray-500 mt-1">
              CSV with "description" column (and optional "part_number")
            </p>
            <input
              type="file"
              accept=".csv"
              className="hidden"
              onChange={handleFileChange}
            />
            <button
              type="button"
              onClick={() => document.querySelector('input[type=file]').click()}
              disabled={uploading}
              className="btn btn-primary"
            >
              {uploading ? "Uploading..." : "Choose file"}
            </button>
          </div>

          {file && !job && (
            <button
              type="submit"
              disabled={uploading}
              className="btn btn-primary w-full"
            >
              Start classification
            </button>
          )}
        </form>
      </div>

      {job && (
        <div className="card p-6">
          <h3 className="font-semibold text-gray-900 mb-4">Job {job.job_id}</h3>
          <div className="grid gap-4 md:grid-cols-3">
            <StatCard
              title="Status"
              value={job.status.replace(/_/g, " ").replace(/\b\w/g, (l) => l.toUpperCase())}
              icon={Clock}
              color={
                job.status === "completed"
                  ? "text-green-600 bg-green-50"
                  : job.status.includes("fail")
                    ? "text-red-600 bg-red-50"
                    : "text-unspsc-600 bg-unspsc-50"
              }
            />
            <StatCard title="Total rows" value={job.total_rows?.toLocaleString() || "0"} icon={FileText} />
            <StatCard
              title="Completed"
              value={job.completed_rows?.toLocaleString() || "0"}
              icon={CheckCircle2}
              color="text-green-600 bg-green-50"
            />
            <StatCard
              title="Failed"
              value={job.failed_rows?.toLocaleString() || "0"}
              icon={AlertCircle}
              color="text-red-600 bg-red-50"
            />
          </div>

          {job.result_url && (
            <div className="mt-6">
              <a
                href={job.result_url}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-outline"
              >
                Download results
              </a>
            </div>
          )}

          {statusMessage && (
            <div className="mt-4 p-3 rounded-md bg-blue-50 text-blue-700 text-sm">
              {statusMessage}
            </div>
          )}
        </div>
      )}

      {uploading && !job && (
        <div className="card p-6 text-center">
          <div className="w-8 h-8 border-2 border-unspsc-600 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-gray-600">Uploading and queuing job...</p>
        </div>
      )}
    </div>
  );
}

function StatCard({ title, value, icon: Icon, color }) {
  return (
    <div className={`p-4 rounded-lg bg-white border border-gray-200 ${color}`}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-medium text-gray-500 uppercase">{title}</p>
          <p className="text-lg font-bold text-gray-900">{value}</p>
        </div>
        <div className="p-2 rounded-lg bg-gray-100">
          <Icon className="w-4 h-4 text-gray-600" />
        </div>
      </div>
    </div>
  );
}
