import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { billing, usage } from "../services/api";
import { CreditCard, RefreshCw, TrendingUp, Banknote } from "lucide-react";

export default function Billing() {
  const { user } = useAuth();
  const [plans, setPlans] = useState([]);
  const [usageData, setUsageData] = useState(null);
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [subscribing, setSubscribing] = useState(false);

  useEffect(() => {
    Promise.all([
      billing.plans().then((r) => setPlans(r.data)).catch(() => setPlans([])),
      usage.get().then((r) => setUsageData(r.data)).catch(() => setUsageData(null)),
      billing.invoices().then((r) => setInvoices(r.data)).catch(() => setInvoices([])),
    ]).finally(() => setLoading(false));
  }, []);

  const handleSubscribe = async (plan) => {
    setSubscribing(true);
    try {
      const res = await billing.subscribe({
        plan,
        success_url: `${window.location.origin}/billing?success=1`,
        cancel_url: `${window.location.origin}/billing?canceled=1`,
      });
      if (res.data.checkout_url) {
        window.location.href = res.data.checkout_url;
      } else if (res.data.order_id) {
        alert(
          `Order created: ${res.data.order_id}. Total: ₹${res.data.total_inr} (incl. GST ₹${res.data.gst_inr}). Complete payment in your Razorpay dashboard.`
        );
      }
    } catch (err) {
      alert(err.response?.data?.detail || "Subscription failed");
    } finally {
      setSubscribing(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <RefreshCw className="w-8 h-8 animate-spin text-unspsc-600" />
      </div>
    );
  }

  const pct = usageData
    ? Math.min((usageData.period_calls / usageData.period_limit) * 100, 100)
    : 0;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Billing</h1>
        <p className="text-gray-600">
          Manage your subscription plan and view invoices.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div className="card p-6">
          <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Banknote className="w-4 h-4" /> Current plan
          </h3>
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-lg bg-unspsc-100 flex items-center justify-center text-unspsc-600 font-bold">
              {usageData?.plan?.charAt(0).toUpperCase() || "F"}
            </div>
            <div>
              <p className="text-lg font-bold text-gray-900">
                {usageData?.plan?.charAt(0).toUpperCase() + usageData?.plan.slice(1) || "Free"}
              </p>
              <p className="text-sm text-gray-500">
                {usageData?.period_calls?.toLocaleString() || "0"} of{" "}
                {usageData?.period_limit?.toLocaleString() || "500"} calls used
              </p>
            </div>
          </div>
        </div>

        <div className="card p-6">
          <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <TrendingUp className="w-4 h-4" /> Usage this month
          </h3>
          <div className="w-full bg-gray-200 rounded-full h-3 mb-2">
            <div
              className={`h-3 rounded-full bg-unspsc-600 transition-all duration-500`}
              style={{ width: `${pct}%` }}
            />
          </div>
          <p className="text-sm text-gray-500">
            {pct.toFixed(0)}% of quota used. Resets{" "}
            {usageData?.reset_date ? new Date(usageData.reset_date).toLocaleDateString() : "—"}
          </p>
        </div>
      </div>

      <div className="card p-6">
        <h3 className="font-semibold text-gray-900 mb-6 flex items-center gap-2">
          <CreditCard className="w-4 h-4" /> Choose a plan
        </h3>
        <div className="grid gap-4 md:grid-cols-3">
          {plans.map((plan) => {
            const isFree = plan.id === "free";
            return (
              <div
                key={plan.id}
                className={`p-4 rounded-xl border ${
                  plan.id === "starter"
                    ? "border-unspsc-600 bg-unspsc-50 ring-2 ring-unspsc-600"
                    : "border-gray-200 hover:border-gray-300"
                }`}
              >
                <div className="flex items-baseline gap-1 mb-2">
                  <span className="text-2xl font-bold">₹{plan.price_inr}</span>
                  <span className="text-sm text-gray-500">/month</span>
                </div>
                <p className="text-sm font-medium text-gray-900 mb-2">
                  {plan.name}
                </p>
                <p className="text-xs text-gray-500 mb-4">
                  {plan.included_calls.toLocaleString()} calls included
                </p>
                <ul className="text-xs text-gray-600 space-y-1 mb-4">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-unspsc-600" />
                      {f}
                    </li>
                  ))}
                </ul>
                {isFree ? (
                  <p className="text-xs text-gray-500">
                    You're on this plan
                  </p>
                ) : (
                  <button
                    onClick={() => handleSubscribe(plan.id)}
                    disabled={subscribing}
                    className="btn btn-primary w-full text-xs py-2"
                  >
                    {subscribing ? "Subscribing..." : `Subscribe ₹${plan.price_inr}`}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div className="card p-6">
        <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <FileText className="w-4 h-4" /> Invoices
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="py-3 px-4 font-semibold text-gray-600">Invoice #</th>
                <th className="py-3 px-4 font-semibold text-gray-600">Amount</th>
                <th className="py-3 px-4 font-semibold text-gray-600">GST</th>
                <th className="py-3 px-4 font-semibold text-gray-600">Status</th>
                <th className="py-3 px-4 font-semibold text-gray-600 text-right">Date</th>
              </tr>
            </thead>
            <tbody>
              {invoices.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-gray-500">
                    No invoices yet.
                  </td>
                </tr>
              ) : (
                invoices.map((inv) => (
                  <tr key={inv.id} className="border-b border-gray-100">
                    <td className="py-3 px-4 font-mono text-sm">
                      {inv.invoice_number || `USI-${inv.id.slice(0, 8)}`}
                    </td>
                    <td className="py-3 px-4 text-gray-900">
                      ₹{inv.amount.toFixed(2)}
                    </td>
                    <td className="py-3 px-4 text-gray-500">
                      ₹{inv.gst_amount.toFixed(2)}
                    </td>
                    <td className="py-3 px-4">
                      <span className={`px-2 py-0.5 rounded text-xs ${
                        inv.status === "paid"
                          ? "bg-green-100 text-green-700"
                          : inv.status === "failed"
                            ? "bg-red-100 text-red-700"
                            : "bg-gray-100 text-gray-700"
                      }`}>
                        {inv.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-gray-500 text-right">
                      {inv.created_at ? new Date(inv.created_at).toLocaleDateString() : "—"}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
