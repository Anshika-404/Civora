import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, FileText } from "lucide-react";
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

    // Search and Filters
    const [searchTerm, setSearchTerm] = useState("");
    const [selectedStatus, setSelectedStatus] = useState("All");
    const [selectedCategory, setSelectedCategory] = useState("All");

    // Filter complaints based on search, status and category
    const filteredComplaints = complaints.filter((complaint) => {
        const matchesSearch =
            complaint.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
            complaint.description.toLowerCase().includes(searchTerm.toLowerCase());

        const matchesStatus =
            selectedStatus === "All" ||
            complaint.status === selectedStatus;

        const matchesCategory =
            selectedCategory === "All" ||
            complaint.category === selectedCategory;

        return matchesSearch && matchesStatus && matchesCategory;
    });

    // Get unique complaint categories
    const categories = Array.from(
        new Set(
            complaints
                .map((complaint) => complaint.category)
                .filter(Boolean)
        )
    );

    // Pagination
    const [currentPage, setCurrentPage] = useState(1);
    const complaintsPerPage = 6;

    const totalPages = Math.ceil(
        filteredComplaints.length / complaintsPerPage
    );

    const startIndex = (currentPage - 1) * complaintsPerPage;

    const currentComplaints = filteredComplaints.slice(
        startIndex,
        startIndex + complaintsPerPage
    );

    useEffect(() => {
        setCurrentPage(1);
    }, [searchTerm, selectedStatus, selectedCategory]);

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
       <div className="min-h-screen bg-[#F8FAF7] p-4 sm:p-6">
            <div className="mx-auto max-w-7xl">
                {/* Header */}
                <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
                    <div>
                        <Link
                            to="/admin/dashboard"
                            className="mb-5 inline-flex items-center gap-2 rounded-lg border border-emerald-100 bg-white px-3 py-2 text-sm font-medium text-slate-600 shadow-sm transition hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-700"
                        >
                            <ArrowLeft size={16} />
                            Back to Dashboard
                        </Link>

                        <div className="flex items-start gap-3 sm:items-center sm:gap-4">
                            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
                                <FileText size={27} />
                            </div>

                            <div>
                                <h1 className="text-2xl font-bold tracking-tight text-slate-900 md:text-3xl">
                                    Complaint Management
                                </h1>

                                <p className="mt-1 text-sm text-slate-500 md:text-base">
                                    Review complaints and assign them to authorities.
                                </p>
                            </div>
                        </div>
                    </div>

                    <LogoutButton />
                </div>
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

            {/* Search and Filters */}
            <div className="mb-6 rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">

                    {/* Search */}
                    <div>
                        <label className="mb-2 block text-sm font-medium text-slate-700">
                            Search Complaints
                        </label>

                        <input
                            type="text"
                            placeholder="Search by title or description..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:bg-white focus:ring-2 focus:ring-emerald-100"
                        />
                    </div>

                    {/* Status Filter */}
                    <div>
                        <label className="mb-2 block text-sm font-medium text-slate-700">
                            Filter by Status
                        </label>

                        <select
                            value={selectedStatus}
                            onChange={(e) => setSelectedStatus(e.target.value)}
                            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-emerald-500 focus:bg-white focus:ring-2 focus:ring-emerald-100"
                        >
                            <option value="All">All Statuses</option>
                            <option value="Reported">Reported</option>
                            <option value="Under Review">Under Review</option>
                            <option value="Verified">Verified</option>
                            <option value="Assigned">Assigned</option>
                            <option value="In Progress">In Progress</option>
                            <option value="Resolved">Resolved</option>
                            <option value="Closed">Closed</option>
                            <option value="Reopened">Reopened</option>
                        </select>
                    </div>

                    {/* Category Filter */}
                    <div>
                        <label className="mb-2 block text-sm font-medium text-slate-700">
                            Filter by Category
                        </label>

                        <select
                            value={selectedCategory}
                            onChange={(e) => setSelectedCategory(e.target.value)}
                            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-emerald-500 focus:bg-white focus:ring-2 focus:ring-emerald-100"
                        >
                            <option value="All">All Categories</option>

                            {categories.map((category) => (
                                <option key={category} value={category}>
                                    {category}
                                </option>
                            ))}
                        </select>
                    </div>

                </div>
            </div>

            {/* Complaint list */}
            <div className="mt-8">
                {loading ? (
                    <p className="text-slate-500">Loading complaints...</p>
                ) : filteredComplaints.length === 0 ? (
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
                        {currentComplaints.map((complaint) => (
                            <div
                                key={complaint._id}
                                className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm sm:p-6"
                            >
                                <div className="flex flex-col justify-between gap-4 sm:flex-row">
                                    <div>
                                        <h2 className="break-words text-xl font-semibold text-slate-900">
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

            {/* Pagination */}
            {!loading && totalPages > 1 && (
                <div className="mt-8 flex flex-wrap items-center justify-center gap-2">

                    {/* Previous Button */}
                    <button
                        onClick={() => setCurrentPage((previous) => previous - 1)}
                        disabled={currentPage === 1}
                        className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-600 transition hover:border-emerald-500 hover:text-emerald-700 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                        Previous
                    </button>

                    {/* Page Numbers */}
                    {Array.from({ length: totalPages }, (_, index) => index + 1).map(
                        (page) => (
                            <button
                                key={page}
                                onClick={() => setCurrentPage(page)}
                                className={`h-10 min-w-10 rounded-lg px-3 text-sm font-semibold transition ${currentPage === page
                                    ? "bg-emerald-700 text-white shadow-sm"
                                    : "border border-slate-200 bg-white text-slate-600 hover:border-emerald-500 hover:text-emerald-700"
                                    }`}
                            >
                                {page}
                            </button>
                        )
                    )}

                    {/* Next Button */}
                    <button
                        onClick={() => setCurrentPage((previous) => previous + 1)}
                        disabled={currentPage === totalPages}
                        className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-600 transition hover:border-emerald-500 hover:text-emerald-700 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                        Next
                    </button>

                </div>
            )}
        </div>
    );
};

export default Complaints;