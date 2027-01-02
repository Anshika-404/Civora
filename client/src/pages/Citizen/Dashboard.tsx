import { useEffect, useState } from "react";
import LogoutButton from "../../components/layout/LogoutButton";
import {
  getMyComplaints,
  updateComplaint,
  type Complaint
} from "../../services/citizenService";
import NotificationToast from "../../components/common/NotificationToast";
import { Link } from "react-router-dom";
import { io } from "socket.io-client";

interface CitizenUser {
  id: string;
  name: string;
  email: string;
  role: string;
}

const CitizenDashboard = () => {
  const [user, setUser] = useState<CitizenUser | null>(null);
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notification, setNotification] = useState<string | null>(null);
  const [editingComplaintId, setEditingComplaintId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [savingEdit, setSavingEdit] = useState(false);

  useEffect(() => {
    const storedUser = localStorage.getItem("civoraUser");

    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch {
        localStorage.removeItem("civoraUser");
      }
    }
  }, []);

  useEffect(() => {
    const fetchComplaints = async () => {
      const token = localStorage.getItem("civoraToken");

      if (!token) {
        setError("Please log in again.");
        setLoading(false);
        return;
      }

      try {
        const data = await getMyComplaints(token);
        setComplaints(data);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Failed to load complaints."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchComplaints();
  }, []);

  // Listen for real-time complaint status updates
  useEffect(() => {
    const socket = io(import.meta.env.VITE_API_URL);

    socket.on(
      "complaintStatusUpdated",
      (data: { complaintId: string; status: string; message: string }) => {
        setComplaints((currentComplaints) =>
          currentComplaints.map((complaint) =>
            complaint._id === data.complaintId
              ? { ...complaint, status: data.status }
              : complaint
          )
        );
        setNotification(data.message);
      }
    );

    return () => {
      socket.disconnect();
    };
  }, []);

  // Open complaint for editing
  const handleEdit = (complaint: Complaint) => {
    setEditingComplaintId(complaint._id);
    setEditTitle(complaint.title);
    setEditDescription(complaint.description);
  };

  // Save updated complaint
  const handleSaveEdit = async (complaintId: string) => {
    const token = localStorage.getItem("civoraToken");

    if (!token) {
      setError("Please log in again.");
      return;
    }

    if (!editTitle.trim() || !editDescription.trim()) {
      setError("Title and description cannot be empty!");
      return;
    }

    try {
      setSavingEdit(true);
      setError("");

      const updatedComplaint = await updateComplaint(
        complaintId,
        {
          title: editTitle.trim(),
          description: editDescription.trim(),
        },
        token
      );

      setComplaints((currentComplaints) =>
        currentComplaints.map((complaint) =>
          complaint._id === complaintId
            ? { ...complaint, ...updatedComplaint }
            : complaint
        )
      );

      setEditingComplaintId(null);
      setNotification("Complaint updated successfully!");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to update complaint."
      );
    } finally {
      setSavingEdit(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAF7] p-6">
      <div className="mx-auto max-w-7xl">

        {/* Welcome Header */}
        <div className="relative mb-8 overflow-hidden rounded-2xl border border-emerald-100 bg-gradient-to-r from-emerald-50 via-white to-white p-7 shadow-sm sm:p-9">

          <div className="absolute -right-10 -top-16 h-48 w-48 rounded-full bg-emerald-100/50 blur-3xl" />

          <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-center">

            <div>
              <span className="inline-flex items-center rounded-full border border-emerald-200 bg-white px-3 py-1 text-xs font-bold tracking-wider text-emerald-800">
                CITIZEN PORTAL
              </span>

              <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-950 sm:text-4xl">
                Welcome back, {user?.name || "Citizen"}!
              </h1>

              <p className="mt-3 text-base font-medium text-slate-600">
                Make your community better, together.
              </p>
            </div>

            <div className="relative flex flex-wrap items-center gap-3">
              <Link
                to="/"
                className="rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 shadow-sm transition hover:border-emerald-600 hover:text-emerald-700"
              >
                Home
              </Link>

              <Link
                to="/citizen/report"
                className="rounded-xl bg-emerald-700 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-800"
              >
                + Report an Issue
              </Link>

              <LogoutButton />
            </div>

          </div>
        </div>

        {/* Complaint Statistics */}
        {loading ? (
          <p className="mt-8 text-slate-500">
            Loading your complaints...
          </p>
        ) : error ? (
          <p className="mt-8 rounded-xl bg-red-50 p-4 text-red-600">
            {error}
          </p>
        ) : (
          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                label: "Total Complaints",
                value: complaints.length,
              },
              {
                label: "In Progress",
                value: complaints.filter((c) =>
                  ["Under Review", "Verified", "Assigned", "In Progress"].includes(
                    c.status
                  )
                ).length,
              },
              {
                label: "Resolved",
                value: complaints.filter((c) =>
                  ["Resolved", "Closed"].includes(c.status)
                ).length,
              },
              {
                label: "Reopened",
                value: complaints.filter((c) => c.status === "Reopened").length,
              },
            ].map((stat) => (
              <div
                key={stat.label}
                className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm"
              >
                <p className="text-sm font-medium text-slate-500">
                  {stat.label}
                </p>

                <h2 className="mt-3 text-3xl font-bold text-emerald-700">
                  {stat.value}
                </h2>
              </div>
            ))}
          </div>
        )}

        {/* My Complaints */}
        {!loading && !error && (
          <div className="mt-10">
            <div className="mb-5">
              <h2 className="text-2xl font-bold text-slate-900">
                My Complaints
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Track the issues you have reported in your community.
              </p>
            </div>

            {complaints.length === 0 ? (
              <div className="rounded-2xl border border-slate-100 bg-white p-8 text-center shadow-sm">
                <p className="font-medium text-slate-700">
                  No complaints reported yet.
                </p>
                <p className="mt-2 text-sm text-slate-500">
                  Your reported complaints will appear here.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {complaints.map((complaint) => (
                  <div
                    key={complaint._id}
                    className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm"
                  >
                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                      <div>
                        {editingComplaintId === complaint._id ? (
                          <div className="mt-3 w-full space-y-3">
                            <input
                              type="text"
                              value={editTitle}
                              onChange={(e) => setEditTitle(e.target.value)}
                              placeholder="Complaint title"
                              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-700 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                            />

                            <textarea
                              value={editDescription}
                              onChange={(e) => setEditDescription(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === "Escape") {
                                  setEditingComplaintId(null);
                                }
                              }}
                              placeholder="Complaint description"
                              rows={3}
                              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-700 outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                            />

                            <div className="flex gap-2">
                              <button
                                type="button"
                                disabled={savingEdit}
                                onClick={() => handleSaveEdit(complaint._id)}
                                className="rounded-lg bg-emerald-700 px-4 py-2 text-sm font-medium text-white transition hover:bg-emerald-800 disabled:opacity-50"
                              >
                                {savingEdit ? "Saving..." : "Save Changes"}
                              </button>

                              <button
                                type="button"
                                disabled={savingEdit}
                                onClick={() => setEditingComplaintId(null)}
                                className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
                              >
                                Cancel
                              </button>
                            </div>
                          </div>
                        ) : (
                          <h3 className="text-lg font-semibold text-slate-900">
                            {complaint.title}
                          </h3>
                        )}

                        <Link
                          to={`/citizen/complaints/${complaint._id}`}
                          className="mt-3 inline-flex text-sm font-semibold text-emerald-700 hover:text-emerald-800"
                        >
                        View Details
                        </Link>

                        {editingComplaintId !== complaint._id && (
                          <button
                            type="button"
                            onClick={() => handleEdit(complaint)}
                            className="ml-3 mt-3 inline-flex items-center gap-2 rounded-lg border border-emerald-100 bg-white px-3 py-2 text-sm font-medium text-emerald-700 shadow-sm transition hover:border-emerald-200 hover:bg-emerald-50"
                          >
                            Edit Complaint
                          </button>
                        )}

                        <p className="mt-1 text-sm text-slate-500">
                          {complaint.category} · {complaint.priority} Priority
                        </p>

                        {/* Uploaded Images */}
                        {complaint.images && complaint.images.length > 0 && (
                          <div className="mt-4 flex flex-wrap gap-3">
                            {complaint.images.map((image, index) => (
                              <img
                                key={image}
                                src={image}
                                alt={`${complaint.title} - image ${index + 1}`}
                                className="h-24 w-24 rounded-xl border border-slate-100 object-cover"
                              />
                            ))}
                          </div>
                        )}

                        <p className="mt-2 text-xs font-medium text-slate-500">
                          👍 {complaint.upvotes} Upvotes
                        </p>

                        <p className="mt-2 text-xs text-slate-400">
                          Reported on{" "}
                          {new Date(complaint.createdAt).toLocaleDateString()}
                        </p>
                      </div>

                      <span className="w-fit rounded-full bg-emerald-50 px-4 py-2 text-sm font-medium text-emerald-700">
                        {complaint.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {notification && (
          <NotificationToast
            message={notification}
            onClose={() => setNotification(null)}
          />
        )}

      </div>
    </div>
  );
};

export default CitizenDashboard;