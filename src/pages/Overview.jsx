import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { usage } from "../services/api";
import {
  Activity,
  Clock,
  AlertCircle,
  CheckCircle2,
  User,
} from "lucide-react";
import { format } from "date-fns";

export default function Overview() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    usage.get()
      .then((res) => setData(res.data))
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, []);

  const pct = data
    ? Math.min((data.period_calls / data.period_limit) * 100, 100)
    : 0;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Overview</h1>
        <p className="text-gray-600">
          Welcome back, {user?.email}. Here's your usage at a glance.
        </p>
      </div>

      {loading ? (
        <div className="animate-pulse flex items-center gap-4 py-4">
          <div className="w-24 h-24 bg-gray-200 rounded-full" />
          <div className="flex-1">
            <div className="h-4 bg-gray-200 rounded w-3/4 mb-2" />
            <div className="h-4 bg-gray-200 rounded w-1/2" />
          </div>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-3">
          <StatCard
            title="Plan"
            value={data?.plan?.charAt(0).toUpperCase() + data?.plan.slice(1) || "Free"}
            icon={User}
            color="text-unspsc-600"
          />
          <StatCard
            title="Calls this month"
            value={data?.period_calls?.toLocaleString() || "0"}
            icon={Activity}
            color="text-gray-900"
          />
          <StatCard
            title="Monthly limit"
            value={data?.period_limit?.toLocaleString() || "500"}
            icon={Clock}
            color="text-gray-600"
          />
        </div>
      )}

      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-gray-900">Usage progress</h3>
          <span className="text-sm font-medium">
            {pct.toFixed(0)}% of limit
          </span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2.5">
          <div
            className={`h-2.5 rounded-full transition-all duration-500 bg-unspsc-600`}
            style={{ width: `${pct}%` }}
          />
        </div>
        <div className="flex justify-between text-sm mt-2">
          <span className="text-gray-500">
            {data?.period_calls?.toLocaleString() || "0"} used
          </span>
          <span className="text-gray-500">
            Reset {data?.reset_date ? format(new Date(data.reset_date), "MMM d") : "—"}
          </span>
        </div>
      </div>

      {data && pct >= 100 && (
        <div className="rounded-md bg-red-50 border border-red-200 p-4 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-red-600 mt-0.5" />
          <div>
            <h3 className="font-semibold text-red-800">Monthly quota reached</h3>
            <p className="text-red-700 text-sm mt-1">
              Free plan has a hard limit. Upgrade to continue classifying.
            </p>
          </div>
        </div>
      )}
      {data && pct >= 80 && pct < 100 && (
        <div className="rounded-md bg-amber-50 border border-amber-200 p-4 flex items-start gap-3">
          <CheckCircle2 className="w-5 h-5 text-amber-600 mt-0.5" />
          <div>
            <h3 className="font-semibold text-amber-800">Approaching quota limit</h3>
            <p className="text-amber-700 text-sm mt-1">
              You've used {pct.toFixed(0)}% of your monthly calls. Consider upgrading.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({ title, value, icon: Icon, color }) {
  return (
    <div className="card">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-500">{title}</p>
          <p className="text-2xl font-bold text-gray-900">{value}</p>
        </div>
        <div className={`p-3 rounded-lg bg-gray-100 ${color}`}>
          <Icon className="w-5 h-5" />
        </div>
      </div>
    </div>
  );
}
