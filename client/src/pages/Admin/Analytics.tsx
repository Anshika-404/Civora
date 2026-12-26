import { useEffect, useState } from "react";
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
          title: "Resolved",
          value: analytics.resolved,
          description: "Successfully resolved",
        },
        {
          title: "Resolution Rate",
          value: analytics.resolutionRate,
          description: "Overall resolution progress",
        },
      ]
    : [];

  return (
    <div className="min-h-screen bg-[#F8FAF7] p-6">
      <div className="mx-auto max-w-7xl">
        <h1 className="text-3xl font-bold text-slate-900">
          Analytics Dashboard
        </h1>

        <p className="mt-2 text-slate-500">
          Monitor civic complaints, track progress, and explore community
          insights.
        </p>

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
                className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm"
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