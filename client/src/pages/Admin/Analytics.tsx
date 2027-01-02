import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, BarChart3 } from "lucide-react";
import { getOverallAnalytics } from "../../services/adminService";
import type { AnalyticsOverview } from "../../services/adminService";

const Analytics = () => {
  const [analytics, setAnalytics] = useState<AnalyticsOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const token = localStorage.getItem("civoraToken");

        if (!token) {
          throw new Error("Please log in as an admin.");
        }

        const data = await getOverallAnalytics(token);
        setAnalytics(data);
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "Failed to load analytics."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchAnalytics();
  }, []);

  const stats = analytics
    ? [
      {
        title: "Total Complaints",
        value: analytics.totalComplaints,
        description: "All complaints submitted",
      },
      {
        title: "Reported",
        value: analytics.reported,
        description: "Awaiting further action",
      },
      {
        title: "Resolved / Closed",
        value: analytics.resolved + analytics.closed,
        description: "Successfully resolved and verified",
      },
      {
        title: "Resolution Rate",
        value: analytics.resolutionRate,
        description: "Overall resolution progress",
      },
    ]
    : [];

  return (
   <div className="min-h-screen bg-[#F8FAF7] p-4 sm:p-6">
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <div className="mb-8">
          <Link
            to="/admin/dashboard"
            className="mb-5 inline-flex items-center gap-2 rounded-lg border border-emerald-100 bg-white px-3 py-2 text-sm font-medium text-slate-600 shadow-sm transition hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-700"
          >
            <ArrowLeft size={16} />
            Back to Dashboard
          </Link>

          <div className="flex items-start gap-3 sm:items-center sm:gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
              <BarChart3 size={27} />
            </div>

            <div>
              <h1 className="text-2xl font-bold tracking-tight text-slate-900 md:text-3xl">
                Analytics Dashboard
              </h1>

              <p className="mt-1 text-sm text-slate-500 md:text-base">
                Monitor civic complaints, track progress, and explore community insights.
              </p>
            </div>
          </div>
        </div>

        {loading && (
          <p className="mt-8 text-slate-500">Loading analytics...</p>
        )}

        {error && (
          <p className="mt-8 rounded-lg bg-red-50 p-4 text-red-600">
            {error}
          </p>
        )}

        {!loading && !error && (
          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {stats.map((stat) => (
              <div
                key={stat.title}
               className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm sm:p-6"
              >
                <p className="text-sm font-medium text-slate-500">
                  {stat.title}
                </p>

                <h2 className="mt-3 text-3xl font-bold text-slate-900">
                  {stat.value}
                </h2>

                <p className="mt-2 text-sm text-slate-400">
                  {stat.description}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Analytics;