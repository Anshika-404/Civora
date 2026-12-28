import { useEffect, useState } from "react";
import Navbar from "../../components/layout/Navbar";
import Footer from "../../components/common/Footer";
import { ChevronDown, ChevronUp, CalendarDays, ThumbsUp } from "lucide-react";
import { useNavigate } from "react-router-dom";

import {
    getAllComplaints,
    getComplaintComments,
    addComplaintComment,
    toggleComplaintUpvote,
    type Complaint,
} from "../../services/citizenService";

interface ComplaintComment {
    _id: string;
    text: string;
    user?: {
        name: string;
    };
    createdAt: string;
}

function ExploreIssues() {
    const [complaints, setComplaints] = useState<Complaint[]>([]);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [totalComplaints, setTotalComplaints] = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [searchQuery, setSearchQuery] = useState("");
    const [sortBy, setSortBy] = useState("newest");
    const [categoryFilter, setCategoryFilter] = useState("");
    const [statusFilter, setStatusFilter] = useState("");
    const [expandedComplaint, setExpandedComplaint] = useState<string | null>(null);
    const navigate = useNavigate();

    const [upvoteLoading, setUpvoteLoading] = useState<string | null>(null);

    const [comments, setComments] = useState<ComplaintComment[]>([]);
    const [commentsLoading, setCommentsLoading] = useState(false);
    const [commentText, setCommentText] = useState("");
    const [commentSubmitting, setCommentSubmitting] = useState(false);

    // Reset pagination when search or sorting changes
    useEffect(() => {
        setCurrentPage(1);
    }, [searchQuery, sortBy, categoryFilter, statusFilter]);

    // Fetch public complaints with pagination
    useEffect(() => {
        const fetchComplaints = async () => {
            try {
                setLoading(true);
                setError("");

                const result = await getAllComplaints(
                    currentPage,
                    10,
                    searchQuery,
                    sortBy,
                    categoryFilter,
                    statusFilter
                );

                setComplaints(result.data);
                setTotalPages(result.totalPages);
                setTotalComplaints(result.total);
            } catch (err) {
                setError(
                    err instanceof Error
                        ? err.message
                        : "Failed to load complaints!"
                );
            } finally {
                setLoading(false);
            }
        };

        fetchComplaints();
    }, [currentPage, searchQuery, sortBy, categoryFilter, statusFilter]);

    // Fetch comments when a complaint is expanded
    useEffect(() => {
        if (!expandedComplaint) {
            setComments([]);
            return;
        }

        setComments([]);
        setCommentText("");

        const fetchComments = async () => {
            try {
                setCommentsLoading(true);

                const data = await getComplaintComments(expandedComplaint);

                setComments(data);
            } catch (err) {
                console.error("Failed to load comments:", err);
                setComments([]);
            } finally {
                setCommentsLoading(false);
            }
        };

        fetchComments();
    }, [expandedComplaint]);

    // Handle complaint upvote
    const handleUpvote = async (complaintId: string) => {
        const token = localStorage.getItem("civoraToken");
        const storedUser = localStorage.getItem("civoraUser");

        let currentUser = null;

        try {
            currentUser = storedUser ? JSON.parse(storedUser) : null;
        } catch {
            currentUser = null;
        }

        // Visitors must log in before upvoting
        if (!token || !currentUser) {
            navigate("/login");
            return;
        }

        // Only citizens can upvote
        if (currentUser.role !== "citizen") {
            return;
        }

        // Prevent multiple requests for the same complaint
        if (upvoteLoading === complaintId) {
            return;
        }

        try {
            setUpvoteLoading(complaintId);

            const result = await toggleComplaintUpvote(complaintId, token);

            // Update the complaint without refetching the entire list
            setComplaints((previousComplaints) =>
                previousComplaints.map((complaint) =>
                    complaint._id === complaintId
                        ? {
                            ...complaint,
                            upvotes: result.upvotes,
                            upvotedBy: result.upvotedBy,
                        }
                        : complaint
                )
            );
        } catch (err) {
            alert(
                err instanceof Error
                    ? err.message
                    : "Unable to upvote this complaint!"
            );
        } finally {
            setUpvoteLoading(null);
        }
    };

    // Add a new comment
    const handleAddComment = async () => {
        const token = localStorage.getItem("civoraToken");
        const storedUser = localStorage.getItem("civoraUser");

        let user = null;

        try {
            user = storedUser ? JSON.parse(storedUser) : null;
        } catch {
            user = null;
        }

        // Visitors must log in before commenting
        if (!token || !user) {
            navigate("/login");
            return;
        }

        // Only citizens can comment
        if (user.role !== "citizen") {
            return;
        }

        if (!expandedComplaint || !commentText.trim()) {
            return;
        }

        try {
            setCommentSubmitting(true);

            await addComplaintComment(
                expandedComplaint,
                commentText.trim(),
                token
            );

            const updatedComments = await getComplaintComments(expandedComplaint);

            setComments(updatedComments);
            setCommentText("");
        } catch (err) {
            alert(
                err instanceof Error
                    ? err.message
                    : "Unable to add comment!"
            );
        } finally {
            setCommentSubmitting(false);
        }
    };

    const storedUser = localStorage.getItem("civoraUser");

    let currentUser = null;

    console.log("Stored User:", storedUser);

    try {
        currentUser = storedUser ? JSON.parse(storedUser) : null;
    } catch {
        currentUser = null;
    }

    // filter complaints
    const filteredComplaints = complaints.filter((complaint) => {
        const query = searchQuery.trim().toLowerCase();

        return (
            complaint.title.toLowerCase().includes(query) ||
            complaint.description.toLowerCase().includes(query)
        );
    });

    // sort complaints
    const sortedComplaints = [...filteredComplaints].sort((a, b) => {
        if (sortBy === "newest") {
            return b._id.localeCompare(a._id);
        }

        if (sortBy === "oldest") {
            return a._id.localeCompare(b._id);
        }

        if (sortBy === "mostUpvoted") {
            return b.upvotes - a.upvotes;
        }

        return 0;
    });

    return (
        <div className="min-h-screen bg-[#F8FAF7] text-slate-900">
            <Navbar />

            <main className="mx-auto max-w-7xl px-6 py-16 md:px-16">

                {/* Page Heading */}
                <div className="mb-10">
                    <p className="text-sm font-semibold uppercase tracking-widest text-emerald-700">
                        Community Issues
                    </p>

                    <h1 className="mt-3 text-4xl font-bold tracking-tight md:text-5xl">
                        Explore Issues
                    </h1>

                    <p className="mt-4 max-w-2xl leading-7 text-slate-500">
                        Discover civic issues reported by your community,
                        support important concerns, and help make your
                        neighbourhood better.
                    </p>
                </div>

                {/* Explore Filters */}
                <div className="mb-10 overflow-hidden rounded-3xl border border-emerald-800/20 bg-gradient-to-br from-[#064E3B] via-[#065F46] to-[#047857] p-6 shadow-xl shadow-emerald-900/10 sm:p-8">

                    {/* Filter Header */}
                    <div className="mb-7 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                        <div>
                            <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-300">
                                Community Explorer
                            </p>

                            <h3 className="mt-2 text-2xl font-bold tracking-tight text-white">
                                Find the Issues That Matter
                            </h3>

                            <p className="mt-2 text-sm text-emerald-100/80">
                                Discover, track and support improvements in your neighbourhood.
                            </p>
                        </div>


                    </div>

                    {/* Search Bar */}
                    <div className="mb-6">
                        <label className="mb-2 block text-sm font-semibold text-emerald-50">
                            Search Community Issues
                        </label>

                        <div className="flex items-center gap-3 rounded-2xl border border-white/60 bg-white px-5 shadow-lg shadow-emerald-950/10 transition focus-within:border-emerald-300 focus-within:ring-4 focus-within:ring-emerald-300/20">
                            <span className="text-xl text-emerald-700">
                                ⌕
                            </span>

                            <input
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Search by issue title or description..."
                                className="w-full bg-transparent py-4 text-sm font-medium text-slate-800 outline-none placeholder:text-slate-400"
                            />
                        </div>
                    </div>

                    {/* Category and Status Filters */}
                    <div className="grid gap-5 sm:grid-cols-2">

                        {/* Category */}
                        <div>
                            <label className="mb-2 block text-sm font-semibold text-emerald-50">
                                Issue Category
                            </label>

                            <select
                                value={categoryFilter}
                                onChange={(e) => setCategoryFilter(e.target.value)}
                                className="w-full cursor-pointer rounded-xl border border-white/20 bg-white px-4 py-3.5 text-sm font-medium text-slate-700 shadow-sm outline-none transition hover:border-emerald-300 focus:border-emerald-300 focus:ring-4 focus:ring-emerald-300/20"
                            >
                                <option value="">All Categories</option>
                                <option value="Road">Road</option>
                                <option value="Water Supply">Water Supply</option>
                                <option value="Electricity">Electricity</option>
                                <option value="Sanitation">Sanitation</option>
                                <option value="Drainage">Drainage</option>
                                <option value="Garbage">Garbage</option>
                            </select>
                        </div>

                        {/* Status */}
                        <div>
                            <label className="mb-2 block text-sm font-semibold text-emerald-50">
                                Complaint Status
                            </label>

                            <select
                                value={statusFilter}
                                onChange={(e) => setStatusFilter(e.target.value)}
                                className="w-full cursor-pointer rounded-xl border border-white/20 bg-white px-4 py-3.5 text-sm font-medium text-slate-700 shadow-sm outline-none transition hover:border-emerald-300 focus:border-emerald-300 focus:ring-4 focus:ring-emerald-300/20"
                            >
                                <option value="">All Statuses</option>
                                <option value="Reported">Reported</option>
                                <option value="Under Review">Under Review</option>
                                <option value="In Progress">In Progress</option>
                                <option value="Resolved">Resolved</option>
                            </select>
                        </div>

                    </div>

                    {/* Sorting and Reset */}
                    <div className="mt-6 flex flex-col justify-between gap-4 border-t border-white/15 pt-5 sm:flex-row sm:items-center">

                        <p className="text-sm text-emerald-100/80">
                            Refine your search to find relevant neighbourhood issues.
                        </p>

                        <div className="flex flex-wrap items-center gap-3">
                            <button
                                type="button"
                                onClick={() => {
                                    setSearchQuery("");
                                    setCategoryFilter("");
                                    setStatusFilter("");
                                    setSortBy("newest");
                                }}
                                className="rounded-xl border border-white/30 px-4 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
                            >
                                Reset Filters
                            </button>

                            <select
                                value={sortBy}
                                onChange={(e) => setSortBy(e.target.value)}
                                className="cursor-pointer rounded-xl border border-white/20 bg-white px-4 py-3 text-sm font-semibold text-emerald-900 outline-none transition focus:ring-4 focus:ring-emerald-300/20"
                            >
                                <option value="newest">Newest First</option>
                                <option value="oldest">Oldest First</option>
                                <option value="mostUpvoted">Most Upvoted</option>
                            </select>
                        </div>

                    </div>

                </div>

                {/* Complaint Count */}
                <div className="mb-8 flex items-center justify-between">
                    <p className="text-sm font-medium text-slate-500">
                        Showing {totalComplaints} complaints
                    </p>
                </div>

                {loading && (
                    <p className="py-16 text-center text-slate-500">
                        Loading community issues...
                    </p>
                )}

                {!loading && error && (
                    <p className="py-16 text-center text-red-500">
                        {error}
                    </p>
                )}

                {/* Complaint Cards */}
                {!loading && !error && complaints.length > 0 && (
                    <div className="grid items-start gap-6 md:grid-cols-2">

                        {sortedComplaints.map((complaint) => {
                            const isExpanded = expandedComplaint === complaint._id;

                            const hasUpvoted = complaint.upvotedBy?.some(
                                (id) => String(id) === String(currentUser?.id)
                            ) ?? false;

                            return (
                                <div
                                    key={complaint._id}
                                    className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-emerald-200 hover:shadow-lg hover:shadow-emerald-900/5"
                                >
                                    {/* Card Header */}
                                    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                                        <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                                            {complaint.category}
                                        </span>
                                        <span
                                            className={`rounded-full px-3 py-1 text-xs font-semibold ${complaint.status === "Reported"
                                                    ? "bg-amber-50 text-amber-700"
                                                    : complaint.status === "Under Review"
                                                        ? "bg-blue-50 text-blue-700"
                                                        : complaint.status === "In Progress"
                                                            ? "bg-emerald-50 text-emerald-700"
                                                            : complaint.status === "Resolved"
                                                                ? "bg-green-100 text-green-700"
                                                                : "bg-slate-100 text-slate-600"
                                                }`}
                                        >
                                            {complaint.status}
                                        </span>
                                    </div>

                                    {/* Complaint Information */}
                                    <h2 className="text-xl font-bold text-slate-900">
                                        {complaint.title}
                                    </h2>

                                    <p className="mt-2 min-h-[72px] text-sm leading-6 text-slate-500 line-clamp-3">
                                        {isExpanded
                                            ? complaint.description
                                            : `${complaint.description.slice(0, 120)}${complaint.description.length > 120 ? "..." : ""}`}
                                    </p>

                                    {/* Complaint Metadata */}
                                    <div className="mt-5 flex flex-wrap items-center gap-5 text-sm text-slate-500">

                                        <span className="flex items-center gap-2">
                                            <ThumbsUp size={16} />
                                            {complaint.upvotes} upvotes
                                        </span>

                                        <span className="flex items-center gap-2">
                                            <CalendarDays size={16} />
                                            {new Date(complaint.createdAt).toLocaleDateString()}
                                        </span>

                                    </div>

                                    {/* Expanded Complaint Details */}
                                    {isExpanded && (
                                        <div className="mt-6 space-y-5 border-t border-slate-100 pt-5">

                                            {/* Priority */}
                                            <div>
                                                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                                                    Priority
                                                </p>

                                                <p className="mt-2 font-medium text-slate-700">
                                                    {complaint.priority || "Not specified"}
                                                </p>
                                            </div>

                                            {/* Location */}
                                            <div>
                                                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                                                    Reported Location
                                                </p>

                                                {complaint.location?.coordinates ? (
                                                    <p className="mt-2 text-sm text-slate-600">
                                                        Latitude: {complaint.location.coordinates[1]}
                                                        <br />
                                                        Longitude: {complaint.location.coordinates[0]}
                                                    </p>
                                                ) : (
                                                    <p className="mt-2 text-sm text-slate-500">
                                                        Location not available
                                                    </p>
                                                )}
                                            </div>

                                            {/* Uploaded Photos */}
                                            {complaint.images?.length > 0 && (
                                                <div>
                                                    <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
                                                        Uploaded Photos
                                                    </p>

                                                    <div className="grid grid-cols-2 gap-3">
                                                        {complaint.images.map((image, index) => (
                                                            <img
                                                                key={index}
                                                                src={image}
                                                                alt={`Complaint ${index + 1}`}
                                                                className="h-40 w-full rounded-xl object-cover"
                                                            />
                                                        ))}
                                                    </div>
                                                </div>
                                            )}

                                            {/* Upvote Button */}
                                            {currentUser?.role !== "authority" &&
                                                currentUser?.role !== "admin" && (
                                                    <button
                                                        onClick={() => handleUpvote(complaint._id)}
                                                        disabled={upvoteLoading === complaint._id}
                                                        className={`flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${hasUpvoted
                                                            ? "bg-emerald-700 text-white hover:bg-emerald-800"
                                                            : "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                                                            }`}
                                                    >
                                                        <ThumbsUp size={17} />

                                                        {upvoteLoading === complaint._id
                                                            ? "Updating..."
                                                            : hasUpvoted
                                                                ? "Upvoted · Remove Vote"
                                                                : "Upvote Issue"}
                                                    </button>
                                                )}

                                            {/* Comments Section */}
                                            <div className="border-t border-slate-100 pt-5">
                                                <h3 className="text-lg font-bold text-slate-900">
                                                    Community Discussion
                                                </h3>

                                                {/* Comments List */}
                                                {commentsLoading ? (
                                                    <p className="mt-4 text-sm text-slate-500">
                                                        Loading comments...
                                                    </p>
                                                ) : comments.length > 0 ? (
                                                    <div className="mt-4 space-y-4">
                                                        {comments.map((comment) => (
                                                            <div
                                                                key={comment._id}
                                                                className="rounded-xl bg-[#F8FAF7] p-4"
                                                            >
                                                                <p className="text-sm font-semibold text-slate-800">
                                                                    {comment.user?.name || "Community Member"}
                                                                </p>

                                                                <p className="mt-2 text-sm leading-6 text-slate-600">
                                                                    {comment.text}
                                                                </p>

                                                                <p className="mt-2 text-xs text-slate-400">
                                                                    {new Date(comment.createdAt).toLocaleDateString()}
                                                                </p>
                                                            </div>
                                                        ))}


                                                    </div>
                                                ) : (
                                                    <p className="mt-4 text-sm text-slate-500">
                                                        No comments yet. Start the discussion!
                                                    </p>
                                                )}

                                                {/* Add Comment Form */}
                                                {(!currentUser || currentUser.role === "citizen") && (
                                                    <div className="mt-5">
                                                        <textarea
                                                            value={commentText}
                                                            onChange={(e) => setCommentText(e.target.value)}
                                                            placeholder="Share your thoughts about this issue..."
                                                            rows={3}
                                                            className="w-full resize-none rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                                                        />

                                                        <div className="mt-3 flex justify-end">
                                                            <button
                                                                onClick={handleAddComment}
                                                                disabled={!commentText.trim() || commentSubmitting}
                                                                className="rounded-xl bg-emerald-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-50"
                                                            >
                                                                {commentSubmitting ? "Posting..." : "Post Comment"}
                                                            </button>
                                                        </div>
                                                    </div>
                                                )}

                                            </div>

                                        </div>
                                    )}

                                    {/* Expand Button */}
                                    <button
                                        onClick={() =>
                                            setExpandedComplaint(
                                                isExpanded ? null : complaint._id
                                            )
                                        }
                                        className="mt-6 flex items-center gap-2 text-sm font-semibold text-emerald-700 transition hover:text-emerald-800"
                                    >
                                        {isExpanded ? "Show Less" : "View Details"}

                                        {isExpanded ? (
                                            <ChevronUp size={17} />
                                        ) : (
                                            <ChevronDown size={17} />
                                        )}
                                    </button>

                                </div>
                            );
                        })}

                    </div>
                )}

                {/* Pagination */}
                {!loading && !error && totalPages > 1 && (
                    <div className="mt-10 flex items-center justify-center gap-4">

                        <button
                            onClick={() => setCurrentPage((prev) => prev - 1)}
                            disabled={currentPage === 1}
                            className="rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-emerald-50 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            ← Previous
                        </button>

                        <span className="text-sm font-medium text-slate-600">
                            Page {currentPage} of {totalPages}
                        </span>

                        <button
                            onClick={() => setCurrentPage((prev) => prev + 1)}
                            disabled={currentPage === totalPages}
                            className="rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-emerald-50 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            Next →
                        </button>

                    </div>
                )}

                {/* Empty State */}
                {!loading && !error && filteredComplaints.length === 0 && (
                    <p className="py-16 text-center text-slate-500">
                        {complaints.length === 0
                            ? "No complaints have been reported yet."
                            : "No matching complaints found. Try a different search."}
                    </p>
                )}
            </main>

            <Footer />
        </div>
    );
}

export default ExploreIssues;