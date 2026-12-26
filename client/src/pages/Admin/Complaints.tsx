import { useEffect, useState } from "react";
import LogoutButton from "../../components/layout/LogoutButton";
import {
    getAllComplaints,
    getAllUsers,
    assignComplaint,
} from "../../services/adminService";

interface Complaint {
    _id: string;
    title: string;
    description: string;
    category: string;
    status: string;
    priority: string;
    assignedTo?: {
        _id: string;
        name: string;
        email: string;
    } | null;
}

interface User {
    _id: string;
    name: string;
    email: string;
    role: string;
}

const Complaints = () => {

    const [complaints, setComplaints] = useState<Complaint[]>([]);
    const [authorities, setAuthorities] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [selectedAuthorities, setSelectedAuthorities] = useState<
        Record<string, string>
    >({});

    const [selectedPriorities, setSelectedPriorities] = useState<
        Record<string, string>
    >({});

    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true);

                const token = localStorage.getItem("civoraToken");

                if (!token) {
                    throw new Error("Authentication token not found!");
                }

                const [complaintData, userData] = await Promise.all([
                    getAllComplaints(token),
                    getAllUsers(token),
                ]);

                setComplaints(complaintData);
                setAuthorities(
                    userData.filter((user: User) => user.role === "authority")
                );
            } catch (error) {
                setError(
                    error instanceof Error
                        ? error.message
                        : "Failed to fetch data!"
                );
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    const handleAssign = async (complaintId: string) => {
        try {
            setError("");
            setSuccess("");

            const token = localStorage.getItem("civoraToken");

            if (!token) {
                throw new Error("Authentication token not found!");
            }

            const assignedTo = selectedAuthorities[complaintId];
            const priority = selectedPriorities[complaintId] || "Medium";

            if (!assignedTo) {
                setError("Please select an authority first!");
                return;
            }

            const updatedComplaint = await assignComplaint(
                complaintId,
                assignedTo,
                priority,
                token
            );

            setComplaints((previous) =>
                previous.map((complaint) =>
                    complaint._id === complaintId
                        ? updatedComplaint
                        : complaint
                )
            );

            setSuccess("Complaint assigned successfully!");
        } catch (error) {
            setError(
                error instanceof Error
                    ? error.message
                    : "Failed to assign complaint!"
            );
        }
    };

    return (
        <div className="min-h-screen bg-[#F8FAF7] p-6">
            <div className="mx-auto max-w-7xl">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <p className="text-sm font-semibold text-emerald-700">
                            ADMIN PORTAL
                        </p>

                        <h1 className="mt-2 text-3xl font-bold text-slate-900">
                            Complaint Management
                        </h1>

                        <p className="mt-2 text-slate-500">
                            Review complaints and assign them to authorities.
                        </p>
                    </div>

                    <LogoutButton />
                </div>

                {/* Feedback messages */}
                {error && (
                    <div className="mt-6 rounded-xl bg-red-50 p-4 text-sm text-red-700">
                        {error}
                    </div>
                )}

                {success && (
                    <div className="mt-6 rounded-xl bg-emerald-50 p-4 text-sm text-emerald-700">
                        {success}
                    </div>
                )}

                {/* Complaint list */}
                <div className="mt-8">
                    {loading ? (
                        <p className="text-slate-500">Loading complaints...</p>
                    ) : complaints.length === 0 ? (
                        <div className="rounded-2xl border border-slate-100 bg-white p-10 text-center">
                            <h2 className="text-lg font-semibold text-slate-800">
                                No complaints found
                            </h2>
                            <p className="mt-2 text-sm text-slate-500">
                                Complaints submitted by citizens will appear here.
                            </p>
                        </div>
                    ) : (
                        <div className="grid gap-5">
                            {complaints.map((complaint) => (
                                <div
                                    key={complaint._id}
                                    className="rounded-2xl border border-slate-100 bg-white p-6 shadow-sm"
                                >
                                    <div className="flex flex-col justify-between gap-4 sm:flex-row">
                                        <div>
                                            <h2 className="text-xl font-semibold text-slate-900">
                                                {complaint.title}
                                            </h2>

                                            <p className="mt-2 text-sm text-slate-600">
                                                {complaint.description}
                                            </p>

                                            <div className="mt-4 flex flex-wrap gap-2 text-xs">
                                                <span className="rounded-full bg-emerald-50 px-3 py-1 font-medium text-emerald-700">
                                                    {complaint.category}
                                                </span>

                                                <span className="rounded-full bg-slate-100 px-3 py-1 text-slate-600">
                                                    {complaint.status}
                                                </span>

                                                <span className="rounded-full bg-amber-50 px-3 py-1 text-amber-700">
                                                    {complaint.priority || "Medium"} Priority
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Assignment Section */}
                                    <div className="mt-6 border-t border-slate-100 pt-5">
                                        <h3 className="mb-4 text-sm font-semibold text-slate-800">
                                            Assign to Authority
                                        </h3>

                                        <div className="grid gap-4 sm:grid-cols-3">
                                            {/* Authority Dropdown */}
                                            <select
                                                value={
                                                    selectedAuthorities[complaint._id] ||
                                                    complaint.assignedTo?._id ||
                                                    ""
                                                }
                                                onChange={(e) =>
                                                    setSelectedAuthorities((previous) => ({
                                                        ...previous,
                                                        [complaint._id]: e.target.value,
                                                    }))
                                                }
                                                className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-emerald-500"
                                            >
                                                <option value="">Select Authority</option>

                                                {authorities.map((authority) => (
                                                    <option key={authority._id} value={authority._id}>
                                                        {authority.name} ({authority.email})
                                                    </option>
                                                ))}
                                            </select>

                                            {/* Priority Dropdown */}
                                            <select
                                                value={
                                                    selectedPriorities[complaint._id] ||
                                                    complaint.priority ||
                                                    "Medium"
                                                }
                                                onChange={(e) =>
                                                    setSelectedPriorities((previous) => ({
                                                        ...previous,
                                                        [complaint._id]: e.target.value,
                                                    }))
                                                }
                                                className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-emerald-500"
                                            >
                                                <option value="Low">Low Priority</option>
                                                <option value="Medium">Medium Priority</option>
                                                <option value="High">High Priority</option>
                                                <option value="Critical">Critical Priority</option>
                                            </select>

                                            {/* Assign Button */}
                                            <button
                                                onClick={() => handleAssign(complaint._id)}
                                                className="rounded-xl bg-emerald-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-800"
                                            >
                                                Assign Complaint
                                            </button>
                                        </div>

                                        {complaint.assignedTo && (
                                            <p className="mt-3 text-sm text-slate-500">
                                                Currently assigned to:{" "}
                                                <span className="font-medium text-emerald-700">
                                                    {complaint.assignedTo.name}
                                                </span>
                                            </p>
                                        )}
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

export default Complaints;