import { useEffect, useState } from "react";
import LogoutButton from "../../components/layout/LogoutButton";
import { Link } from "react-router-dom";

interface Complaint {
  _id: string;
  title: string;
  description: string;
  category: string;
  status: string;
  priority: string;
  createdAt: string;
}

const AuthorityDashboard = () => {

  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updateError, setUpdateError] = useState("");

  const [updatingComplaintId, setUpdatingComplaintId] = useState<string | null>(null);

  // Fetch assigned complaints for the authority
  useEffect(() => {
    const fetchAssignedComplaints = async () => {
      try {
        const token = localStorage.getItem("civoraToken");

        if (!token) {
          throw new Error("Authentication token not found!");
        }

        const response = await fetch(
         `${import.meta.env.VITE_API_URL}/authority/my-complaints`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const result = await response.json();

        if (!response.ok) {
          throw new Error(
            result.message || "Failed to fetch assigned complaints!"
          );
        }

        setComplaints(result.data);
      } catch (error) {
        setError(
          error instanceof Error
            ? error.message
            : "Something went wrong!"
        );
      } finally {
        setLoading(false);
      }
    };

    fetchAssignedComplaints();
  }, []);

  // Function to handle status update for a complaint
  const handleStatusUpdate = async (
    complaintId: string,
    status: string
  ) => {
    try {
      setUpdatingComplaintId(complaintId);
      setUpdateError("");

      const token = localStorage.getItem("civoraToken");

      if (!token) {
        throw new Error("Authentication token not found!");
      }

      const response = await fetch(
        `${import.meta.env.VITE_API_URL}/authority/my-complaints/${complaintId}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ status }),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.message || "Failed to update complaint status!"
        );
      }

      setComplaints((previous) =>
        previous.map((complaint) =>
          complaint._id === complaintId
            ? { ...complaint, status: result.data.status }
            : complaint
        )
      );
    } catch (error) {
      setUpdateError(
        error instanceof Error
          ? error.message
          : "Something went wrong!"
      );
    }
    finally {
      setUpdatingComplaintId(null);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAF7] p-6">
      <div className="mx-auto max-w-7xl">

        {/* Header */}
        <div className="relative mb-8 overflow-hidden rounded-2xl border border-emerald-100 bg-gradient-to-r from-emerald-50 via-white to-white p-7 shadow-sm sm:p-9">

          <div className="absolute -right-10 -top-16 h-48 w-48 rounded-full bg-emerald-100/50 blur-3xl" />

          <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-center">

            <div>
              <span className="inline-flex items-center rounded-full border border-emerald-200 bg-white px-3 py-1 text-xs font-bold tracking-wider text-emerald-800">
                AUTHORITY PORTAL
              </span>

              <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
                Authority Dashboard
              </h1>

              <p className="mt-3 text-base font-medium text-slate-600">
                Manage assigned civic complaints and monitor resolution progress.
              </p>
            </div>

            <div className="relative flex flex-wrap items-center gap-3">
              <Link
                to="/"
                className="rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-emerald-600 hover:text-emerald-700"
              >
                Home
              </Link>

              <LogoutButton />
            </div>

          </div>
        </div>
        {/* Assigned Complaints */}
        <div className="mt-10">
          <h2 className="text-2xl font-bold text-slate-900">
            Assigned Complaints
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            Complaints assigned to your authority account.
          </p>

          {loading ? (
            <p className="mt-6 text-slate-500">
              Loading assigned complaints...
            </p>
          ) : error ? (
            <p className="mt-6 rounded-xl bg-red-50 p-4 text-sm text-red-700">
              {error}
            </p>
          ) : complaints.length === 0 ? (
            <div className="mt-6 rounded-2xl border border-slate-100 bg-white p-8 text-center">
              <p className="font-semibold text-slate-800">
                No complaints assigned yet.
              </p>
              <p className="mt-2 text-sm text-slate-500">
                Complaints assigned by the admin will appear here.
              </p>
            </div>
          ) : (
            <div className="mt-6 grid gap-5">
              {complaints.map((complaint) => (
                <div
                  key={complaint._id}
                  className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm sm:p-6"
                >
                  <h3 className="break-words text-lg font-semibold text-slate-900">
                    {complaint.title}
                  </h3>

                  <p className="mt-2 text-sm text-slate-600">
                    {complaint.description}
                  </p>

                  <div className="mt-4 flex flex-wrap gap-2 text-xs">
                    <span className="rounded-full bg-emerald-50 px-3 py-1 text-emerald-700">
                      {complaint.category}
                    </span>

                    <span className="rounded-full bg-slate-100 px-3 py-1 text-slate-600">
                      {complaint.status}
                    </span>

                    <span className="rounded-full bg-amber-50 px-3 py-1 text-amber-700">
                      {complaint.priority} Priority
                    </span>
                  </div>

                  {/* Update Complaint Status */}
                  <div className="mt-6 border-t border-slate-100 pt-5">

                    {updateError && (
                      <p className="mb-3 rounded-lg bg-red-50 p-3 text-sm text-red-600">
                        {updateError}
                      </p>
                    )}

                    <h4 className="mb-3 text-sm font-semibold text-slate-800">
                      Update Complaint Status
                    </h4>

                    <select
                      value={complaint.status}
                      onChange={(e) =>
                        handleStatusUpdate(complaint._id, e.target.value)
                      }
                      disabled={updatingComplaintId === complaint._id}
                      className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-emerald-500 sm:w-72 disabled:cursor-not-allowed disabled:opacity-60"
                    >

                      {updatingComplaintId === complaint._id && (
                        <p className="mt-2 text-xs text-emerald-700">
                          Updating status...
                        </p>
                      )}

                      <option value="Under Review">Under Review</option>
                      <option value="Verified">Verified</option>
                      <option value="Assigned">Assigned</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Resolved">Resolved</option>
                    </select>
                  </div>

                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  );
};

export default AuthorityDashboard;