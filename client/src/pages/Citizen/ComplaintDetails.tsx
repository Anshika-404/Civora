import { useEffect, useState } from "react";
import { io } from "socket.io-client";
import { useNavigate, useParams } from "react-router-dom";
import LogoutButton from "../../components/layout/LogoutButton";
import { ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";
import {
  getComplaintById,
  verifyComplaintResolution,
  reopenComplaint,
  type Complaint,
} from "../../services/citizenService";

const ComplaintDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [complaint, setComplaint] = useState<Complaint | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [actionLoading, setActionLoading] = useState(false);
  const [reopenReason, setReopenReason] = useState("");
  const [actionMessage, setActionMessage] = useState("");

  useEffect(() => {
    const fetchComplaint = async () => {
      const token = localStorage.getItem("civoraToken");

      if (!token) {
        setError("Please log in again.");
        setLoading(false);
        return;
      }

      if (!id) {
        setError("Invalid complaint ID.");
        setLoading(false);
        return;
      }

      try {
        const data = await getComplaintById(id, token);
        setComplaint(data);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Failed to load complaint details."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchComplaint();
  }, [id]);

  // Listen for real-time complaint status updates
  useEffect(() => {
    const socket = io(import.meta.env.VITE_API_URL);

    socket.on(
      "complaintStatusUpdated",
      (data: { complaintId: string; status: string }) => {
        if (data.complaintId === id) {
          setComplaint((currentComplaint) =>
            currentComplaint
              ? { ...currentComplaint, status: data.status }
              : currentComplaint
          );
        }
      }
    );

    return () => {
      socket.disconnect();
    };
  }, [id]);

  const handleVerifyResolution = async () => {
    const token = localStorage.getItem("civoraToken");

    if (!token || !id) {
      setActionMessage("Please log in again.");
      return;
    }

    try {
      setActionLoading(true);
      setActionMessage("");

      const result = await verifyComplaintResolution(id, token);

      setComplaint(result.data);
      setActionMessage(result.message);
    } catch (err) {
      setActionMessage(
        err instanceof Error
          ? err.message
          : "Failed to verify resolution."
      );
    } finally {
      setActionLoading(false);
    }
  };

  const handleReopenComplaint = async () => {
    const token = localStorage.getItem("civoraToken");

    if (!token || !id) {
      setActionMessage("Please log in again.");
      return;
    }

    if (!reopenReason.trim()) {
      setActionMessage("Please provide a reason for reopening.");
      return;
    }

    try {
      setActionLoading(true);
      setActionMessage("");

      const result = await reopenComplaint(
        id,
        reopenReason,
        token
      );

      setComplaint(result.data);
      setReopenReason("");
      setActionMessage(result.message);
    } catch (err) {
      setActionMessage(
        err instanceof Error
          ? err.message
          : "Failed to reopen complaint."
      );
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F8FAF7] p-6">
        <p className="text-slate-500">Loading complaint details...</p>
      </div>
    );
  }

  if (error || !complaint) {
    return (
      <div className="min-h-screen bg-[#F8FAF7] p-6">
        <p className="text-red-600">
          {error || "Complaint not found."}
        </p>

        <button
          onClick={() => navigate("/citizen/dashboard")}
          className="mt-4 font-medium text-emerald-700"
        >
          Back to Dashboard
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAF7] p-6">
      <div className="mx-auto max-w-5xl">

        <div className="mb-8 flex items-center justify-between">
          <div>
            <p className="text-sm font-semibold text-emerald-700">
              CITIZEN PORTAL
            </p>

            <h1 className="mt-2 text-3xl font-bold text-slate-900">
              Complaint Details
            </h1>
          </div>

          <LogoutButton />
        </div>

        <div className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm">

          <h2 className="text-2xl font-bold text-slate-900">
            {complaint.title}
          </h2>

          <p className="mt-3 leading-relaxed text-slate-600">
            {complaint.description}
          </p>

          {actionMessage && (
            <div className="mt-4 rounded-xl border border-emerald-100 bg-emerald-50 p-4 text-sm font-medium text-emerald-800">
              {actionMessage}
            </div>
          )}

          <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <p className="text-sm text-slate-400">Category</p>
              <p className="mt-1 font-semibold text-slate-800">
                {complaint.category}
              </p>
            </div>

            <div>
              <p className="text-sm text-slate-400">Priority</p>
              <p className="mt-1 font-semibold text-slate-800">
                {complaint.priority}
              </p>
            </div>

            <div>
              <p className="text-sm text-slate-400">Status</p>
              <p className="mt-1 font-semibold text-emerald-700">
                {complaint.status}
              </p>
            </div>

            <div>
              <p className="text-sm text-slate-400">Upvotes</p>
              <p className="mt-1 font-semibold text-slate-800">
                {complaint.upvotes}
              </p>
            </div>

            <div>
              <p className="text-sm text-slate-400">Reported On</p>
              <p className="mt-1 font-semibold text-slate-800">
                {new Date(complaint.createdAt).toLocaleDateString()}
              </p>
            </div>
          </div>

          {complaint.location?.coordinates && (
            <div className="mt-6 rounded-xl bg-emerald-50 p-5">
              <h3 className="font-semibold text-slate-900">
                Reported Location
              </h3>

              <p className="mt-2 text-sm text-slate-600">
                Latitude: {complaint.location.coordinates[1]}
              </p>

              <p className="mt-1 text-sm text-slate-600">
                Longitude: {complaint.location.coordinates[0]}
              </p>
            </div>
          )}

          {complaint.images && complaint.images.length > 0 && (
            <div className="mt-8">
              <h3 className="mb-4 text-lg font-semibold text-slate-900">
                Uploaded Photos
              </h3>

              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                <div className="mt-8">
                  <h3 className="mb-4 text-lg font-semibold text-slate-900">
                    Uploaded Photos
                  </h3>

                  <div className="mt-8">
                    <h3 className="mb-4 text-lg font-semibold text-slate-900">
                      Uploaded Photos
                    </h3>

                    {complaint.images && complaint.images.length > 0 ? (
                      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                        {complaint.images.map((image, index) => (
                          <img
                            key={image}
                            src={image}
                            alt={`Complaint image ${index + 1}`}
                            className="h-40 w-full rounded-xl object-cover"
                          />
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-slate-500">
                        No photos were uploaded for this complaint.
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

        </div>


        {complaint.status === "Resolved" && (
          <div className="mt-8 rounded-xl border border-emerald-100 bg-emerald-50 p-5">
            <h3 className="text-lg font-semibold text-slate-900">
              Is this issue resolved?
            </h3>

            <p className="mt-2 text-sm text-slate-600">
              Confirm if the authority has successfully fixed this issue.
            </p>

            <button
              onClick={handleVerifyResolution}
              disabled={actionLoading}
              className="mt-4 rounded-xl bg-emerald-600 px-5 py-3 font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-50"
            >
              {actionLoading ? "Processing..." : "Verify Resolution"}
            </button>
          </div>
        )}


        {["Resolved", "Closed"].includes(complaint.status) && (
          <div className="mt-6 rounded-xl border border-amber-100 bg-amber-50 p-5">
            <h3 className="text-lg font-semibold text-slate-900">
              Issue still exists?
            </h3>

            <p className="mt-2 text-sm text-slate-600">
              If the problem hasn't been fixed, you can reopen this complaint.
            </p>

            <textarea
              value={reopenReason}
              onChange={(e) => setReopenReason(e.target.value)}
              placeholder="Explain why this issue needs to be reopened..."
              rows={3}
              className="mt-4 w-full rounded-xl border border-slate-200 bg-white p-3 text-sm outline-none focus:border-emerald-500"
            />

            <button
              onClick={handleReopenComplaint}
              disabled={actionLoading || !reopenReason.trim()}
              className="mt-4 rounded-xl bg-amber-600 px-5 py-3 font-semibold text-white transition hover:bg-amber-700 disabled:opacity-50"
            >
              {actionLoading ? "Processing..." : "Reopen Complaint"}
            </button>
          </div>
        )}

        <Link
          to="/citizen/dashboard"
          className="mt-5 inline-flex items-center gap-2 rounded-lg border border-emerald-100 bg-white px-3 py-2 text-sm font-medium text-slate-600 shadow-sm transition hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-700"
        >
          <ArrowLeft size={16} />
          Back to Dashboard
        </Link>

      </div>
    </div>
  );
};

export default ComplaintDetails;