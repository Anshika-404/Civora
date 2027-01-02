import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
    ArrowLeft,
    Building2,
    Plus,
    Users,
    Pencil,
} from "lucide-react";

import LogoutButton from "../../components/layout/LogoutButton";
import {
    getAllDepartments,
    createDepartment,
    toggleDepartmentStatus,
    updateDepartment,
    getAllUsers,
    assignDepartmentAuthorities
} from "../../services/adminService";

interface Department {
    _id: string;
    name: string;
    category: string;
    description: string;
    isActive: boolean;
    head?: {
        _id: string;
        name: string;
        email: string;
    } | null;
    authorities: {
        _id: string;
        name: string;
        email: string;
    }[];
}

interface AuthorityUser {
    _id: string;
    name: string;
    email: string;
    role: string;
}

function Departments() {
    const [departments, setDepartments] = useState<Department[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [showForm, setShowForm] = useState(false);
    const [departmentName, setDepartmentName] = useState("");
    const [departmentCategory, setDepartmentCategory] = useState("");
    const [departmentDescription, setDepartmentDescription] = useState("");
    const [creating, setCreating] = useState(false);
    const [editingDepartment, setEditingDepartment] = useState<Department | null>(null);
    const [editName, setEditName] = useState("");
    const [editCategory, setEditCategory] = useState("");
    const [editDescription, setEditDescription] = useState("");
    const [updating, setUpdating] = useState(false);
    const [authorityUsers, setAuthorityUsers] = useState<AuthorityUser[]>([]);
    const [assigningDepartment, setAssigningDepartment] =
        useState<Department | null>(null);

    const [selectedHead, setSelectedHead] = useState("");

    const [selectedAuthorities, setSelectedAuthorities] =
        useState<string[]>([]);

    const [assigning, setAssigning] = useState(false);

    const token = localStorage.getItem("civoraToken") || "";

    useEffect(() => {
        const fetchDepartments = async () => {
            try {
                setLoading(true);
                setError("");

                const data = await getAllDepartments(token);
                setDepartments(data);

                const users = await getAllUsers(token);

                setAuthorityUsers(
                    users.filter((user: AuthorityUser) => user.role === "authority")
                );
            } catch (err) {
                setError(
                    err instanceof Error
                        ? err.message
                        : "Failed to fetch departments."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchDepartments();
    }, [token]);

    const handleCreateDepartment = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!departmentName.trim() || !departmentCategory.trim()) {
            setError("Department name and category are required!");
            return;
        }

        try {
            setCreating(true);

            const newDepartment = await createDepartment({
                name: departmentName.trim(),
                category: departmentCategory.trim(),
                description: departmentDescription.trim(),
            }, token);

            setDepartments((prev) => [newDepartment, ...prev]);

            setDepartmentName("");
            setDepartmentCategory("");
            setDepartmentDescription("");
            setShowForm(false);

            alert("Department created successfully!");
        } catch (err) {
            alert(
                err instanceof Error
                    ? err.message
                    : "Failed to create department."
            );
        } finally {
            setCreating(false);
        }
    };

    const handleToggleStatus = async (department: Department) => {
        const action = department.isActive ? "deactivate" : "activate";

        const confirmed = window.confirm(
            `Are you sure you want to ${action} ${department.name}?`
        );

        if (!confirmed) return;

        try {
            const updatedDepartment = await toggleDepartmentStatus(
                department._id,
                action,
                token
            );

            setDepartments((prev) =>
                prev.map((item) =>
                    item._id === department._id
                        ? {
                            ...item,
                            isActive: updatedDepartment.isActive,
                        }
                        : item
                )
            );
        } catch (err) {
            alert(
                err instanceof Error
                    ? err.message
                    : "Failed to update department status."
            );
        }
    };

    const handleEditDepartment = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!editingDepartment || !editName.trim() || !editCategory.trim()) {
            alert("Department name and category are required.");
            return;
        }

        try {
            setUpdating(true);

            const updatedDepartment = await updateDepartment(
                editingDepartment._id,
                {
                    name: editName.trim(),
                    category: editCategory.trim(),
                    description: editDescription.trim(),
                },
                token
            );

            setDepartments((prev) =>
                prev.map((department) =>
                    department._id === editingDepartment._id
                        ? { ...department, ...updatedDepartment }
                        : department
                )
            );

            setEditingDepartment(null);
            setEditName("");
            setEditDescription("");

        } catch (err) {
            alert(
                err instanceof Error
                    ? err.message
                    : "Failed to update department."
            );
        } finally {
            setUpdating(false);
        }
    };

    const handleAssignAuthorities = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!assigningDepartment) return;

        if (
            selectedHead &&
            !selectedAuthorities.includes(selectedHead)
        ) {
            alert("Department Head must also be an assigned authority.");
            return;
        }

        try {
            setAssigning(true);

            const updatedDepartment = await assignDepartmentAuthorities(
                assigningDepartment._id,
                {
                    head: selectedHead || null,
                    authorities: selectedAuthorities,
                },
                token
            );

            setDepartments((prev) =>
                prev.map((department) =>
                    department._id === assigningDepartment._id
                        ? { ...department, ...updatedDepartment }
                        : department
                )
            );

            setAssigningDepartment(null);
            setSelectedHead("");
            setSelectedAuthorities([]);

            alert("Authorities assigned successfully!");
        } catch (err) {
            alert(
                err instanceof Error
                    ? err.message
                    : "Failed to assign authorities."
            );
        } finally {
            setAssigning(false);
        }
    };

    return (
        <div className="mx-auto max-w-7xl">

            {/* Header */}
            <div className="mb-8 flex flex-wrap items-center justify-between gap-5">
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
                            <Building2 size={27} />
                        </div>

                        <div>
                            <h1 className="text-2xl font-bold tracking-tight text-slate-900 md:text-3xl">
                                Department Management
                            </h1>

                            <p className="mt-1 text-sm text-slate-500 md:text-base">
                                Organise departments and manage authority assignments.
                            </p>
                        </div>
                    </div>
                </div>

                <LogoutButton />
            </div>

            {/* Department List */}
            <div className="rounded-2xl border border-slate-100 bg-white p-4 shadow-sm sm:p-6">

                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h2 className="text-xl font-bold text-slate-900">
                            All Departments
                        </h2>
                        <p className="mt-1 text-sm text-slate-500">
                            Manage departments across Civora.
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                        <div className="flex items-center gap-2 rounded-xl bg-emerald-50 px-4 py-2 text-emerald-700">
                            <Users size={18} />
                            <span className="text-sm font-semibold">
                                {departments.length} Departments
                            </span>
                        </div>

                        <button
                            onClick={() => setShowForm((prev) => !prev)}
                            className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700"
                        >
                            <Plus size={18} />
                            Add Department
                        </button>
                    </div>
                </div>

                {/* Create Department Form */}
                {showForm && (
                    <form
                        onSubmit={handleCreateDepartment}
                        className="mt-6 rounded-xl border border-emerald-100 bg-emerald-50/40 p-5"
                    >
                        <h3 className="mb-4 font-semibold text-slate-800">
                            Create New Department
                        </h3>

                        <div className="grid gap-4 md:grid-cols-2">
                            <div>
                                <label className="mb-2 block text-sm font-medium text-slate-700">
                                    Department Name
                                </label>

                                <input
                                    type="text"
                                    value={departmentName}
                                    onChange={(e) => setDepartmentName(e.target.value)}
                                    placeholder="e.g. Water Supply"
                                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                                    required
                                />
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-medium text-slate-700">
                                    Complaint Category
                                </label>

                                <input
                                    type="text"
                                    value={departmentCategory}
                                    onChange={(e) => setDepartmentCategory(e.target.value)}
                                    placeholder="e.g. Road, Electricity, Water"
                                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                                    required
                                />
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-medium text-slate-700">
                                    Description
                                </label>

                                <input
                                    type="text"
                                    value={departmentDescription}
                                    onChange={(e) =>
                                        setDepartmentDescription(e.target.value)
                                    }
                                    placeholder="Briefly describe the department"
                                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                                />
                            </div>
                        </div>

                        <div className="mt-5 flex justify-end gap-3">
                            <button
                                type="button"
                                onClick={() => setShowForm(false)}
                                className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
                            >
                                Cancel
                            </button>

                            <button
                                type="submit"
                                disabled={creating}
                                className="rounded-lg bg-emerald-600 px-5 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                                {creating ? "Creating..." : "Create Department"}
                            </button>
                        </div>
                    </form>
                )}

                {/* Edit Department Form */}
                {editingDepartment && (
                    <form
                        onSubmit={handleEditDepartment}
                        className="mt-6 rounded-xl border border-amber-100 bg-amber-50/40 p-5"
                    >
                        <h3 className="mb-4 font-semibold text-slate-800">
                            Edit Department
                        </h3>

                        <div className="grid gap-4 md:grid-cols-2">
                            <div>
                                <label className="mb-2 block text-sm font-medium text-slate-700">
                                    Department Name
                                </label>

                                <input
                                    type="text"
                                    value={editName}
                                    onChange={(e) => setEditName(e.target.value)}
                                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                                    required
                                />
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-medium text-slate-700">
                                    Complaint Category
                                </label>

                                <input
                                    type="text"
                                    value={editCategory}
                                    onChange={(e) => setEditCategory(e.target.value)}
                                    placeholder="e.g. Road, Electricity, Water"
                                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                                    required
                                />
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-medium text-slate-700">
                                    Description
                                </label>

                                <input
                                    type="text"
                                    value={editDescription}
                                    onChange={(e) => setEditDescription(e.target.value)}
                                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                                />
                            </div>
                        </div>

                        <div className="mt-5 flex justify-end gap-3">
                            <button
                                type="button"
                                onClick={() => setEditingDepartment(null)}
                                className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
                            >
                                Cancel
                            </button>

                            <button
                                type="submit"
                                disabled={updating}
                                className="rounded-lg bg-emerald-600 px-5 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-60"
                            >
                                {updating ? "Saving..." : "Save Changes"}
                            </button>
                        </div>
                    </form>
                )}

                {/* Assign Authorities Form */}
                {assigningDepartment && (
                    <form
                        onSubmit={handleAssignAuthorities}
                        className="mt-6 rounded-xl border border-blue-100 bg-blue-50/30 p-5"
                    >
                        <div className="mb-5">
                            <h3 className="font-semibold text-slate-800">
                                Assign Authorities
                            </h3>
                            <p className="mt-1 text-sm text-slate-500">
                                Assign authority users to {assigningDepartment.name}.
                            </p>
                        </div>

                        {/* Select Authorities */}
                        <div>
                            <label className="mb-3 block text-sm font-medium text-slate-700">
                                Select Authorities
                            </label>

                            {authorityUsers.length === 0 ? (
                                <p className="rounded-lg bg-white p-4 text-sm text-slate-500">
                                    No authority users available.
                                </p>
                            ) : (
                                <div className="grid gap-3 sm:grid-cols-2">
                                    {authorityUsers.map((user) => (
                                        <label
                                            key={user._id}
                                            className="flex cursor-pointer items-center gap-3 rounded-xl border border-slate-200 bg-white p-3 transition hover:border-emerald-300"
                                        >
                                            <input
                                                type="checkbox"
                                                checked={selectedAuthorities.includes(user._id)}
                                                onChange={(e) => {
                                                    if (e.target.checked) {
                                                        setSelectedAuthorities((prev) => [
                                                            ...prev,
                                                            user._id,
                                                        ]);
                                                    } else {
                                                        setSelectedAuthorities((prev) =>
                                                            prev.filter((id) => id !== user._id)
                                                        );

                                                        if (selectedHead === user._id) {
                                                            setSelectedHead("");
                                                        }
                                                    }
                                                }}
                                                className="h-4 w-4 accent-emerald-600"
                                            />

                                            <div>
                                                <p className="text-sm font-semibold text-slate-800">
                                                    {user.name}
                                                </p>
                                                <p className="text-xs text-slate-500">
                                                    {user.email}
                                                </p>
                                            </div>
                                        </label>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Select Department Head */}
                        <div className="mt-5">
                            <label className="mb-2 block text-sm font-medium text-slate-700">
                                Department Head
                            </label>

                            <select
                                value={selectedHead}
                                onChange={(e) => setSelectedHead(e.target.value)}
                                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-emerald-500"
                            >
                                <option value="">No Department Head</option>

                                {authorityUsers
                                    .filter((user) =>
                                        selectedAuthorities.includes(user._id)
                                    )
                                    .map((user) => (
                                        <option key={user._id} value={user._id}>
                                            {user.name}
                                        </option>
                                    ))}
                            </select>
                        </div>

                        <div className="mt-5 flex justify-end gap-3">
                            <button
                                type="button"
                                onClick={() => setAssigningDepartment(null)}
                                className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
                            >
                                Cancel
                            </button>

                            <button
                                type="submit"
                                disabled={assigning}
                                className="rounded-lg bg-emerald-600 px-5 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-60"
                            >
                                {assigning ? "Assigning..." : "Save Assignments"}
                            </button>
                        </div>
                    </form>
                )}

                {loading ? (
                    <p className="py-10 text-center text-slate-500">
                        Loading departments...
                    </p>
                ) : error ? (
                    <p className="py-10 text-center text-red-500">
                        {error}
                    </p>
                ) : departments.length === 0 ? (
                    <div className="py-12 text-center">
                        <Building2
                            size={38}
                            className="mx-auto text-slate-300"
                        />
                        <p className="mt-3 font-semibold text-slate-700">
                            No departments yet
                        </p>
                        <p className="mt-1 text-sm text-slate-500">
                            Create your first department to get started.
                        </p>
                    </div>
                ) : (
                    <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                        {departments.map((department) => (
                            <div
                                key={department._id}
                                className="flex h-full min-h-[340px] flex-col rounded-xl border border-slate-100 p-4 transition hover:border-emerald-200 hover:shadow-md sm:p-5"
                            >
                                <div className="flex items-start justify-between gap-3">
                                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                                        <Building2 size={21} />
                                    </div>

                                    <span
                                        className={`rounded-full px-3 py-1 text-xs font-semibold ${department.isActive
                                            ? "bg-emerald-50 text-emerald-700"
                                            : "bg-slate-100 text-slate-500"
                                            }`}
                                    >
                                        {department.isActive ? "Active" : "Inactive"}
                                    </span>
                                </div>

                                <h3 className="mt-4 text-lg font-bold text-slate-800">
                                    {department.name}
                                </h3>

                                <span className="mt-2 inline-flex w-fit items-center rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                                    Category: {department.category || "Not assigned"}
                                </span>

                                <p className="mt-2 min-h-[72px] text-sm leading-6 text-slate-500 line-clamp-3">
                                    {department.description || "No description available."}
                                </p>

                                <div className="mt-4 border-t border-slate-100 pt-4 text-sm text-slate-500">
                                    <p>
                                        Department Head:{" "}
                                        <span className="font-medium text-slate-700">
                                            {department.head?.name || "Not assigned"}
                                        </span>
                                    </p>

                                    <p className="mt-2">
                                        Authorities:{" "}
                                        <span className="font-semibold text-emerald-700">
                                            {department.authorities?.length || 0}
                                        </span>
                                    </p>
                                </div>

                                <div className="mt-5 border-t border-slate-100 pt-4">

                                    <button
                                        onClick={() => {
                                            setAssigningDepartment(department);

                                            setSelectedAuthorities(
                                                department.authorities?.map((user) => user._id) || []
                                            );

                                            setSelectedHead(department.head?._id || "");

                                            setShowForm(false);
                                            setEditingDepartment(null);
                                        }}
                                        className="mb-3 flex w-full items-center justify-center gap-2 rounded-xl border border-blue-100 bg-blue-50 px-4 py-2.5 text-sm font-semibold text-blue-700 transition hover:bg-blue-100"
                                    >
                                        <Users size={16} />
                                        Manage Authorities
                                    </button>

                                    <button
                                        onClick={() => {
                                            setEditingDepartment(department);
                                            setEditName(department.name);
                                            setEditCategory(department.category || "");
                                            setEditDescription(department.description || "");
                                            setShowForm(false);
                                        }}
                                        className="mb-3 flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-100 bg-emerald-50 px-4 py-2.5 text-sm font-semibold text-emerald-700 transition hover:bg-emerald-100"
                                    >
                                        <Pencil size={16} />
                                        Edit Department
                                    </button>

                                    <button
                                        onClick={() => handleToggleStatus(department)}
                                        className={`w-full rounded-xl px-4 py-2.5 text-sm font-semibold transition ${department.isActive
                                            ? "border border-red-100 bg-red-50 text-red-600 hover:bg-red-100"
                                            : "border border-emerald-100 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                                            }`}
                                    >
                                        {department.isActive
                                            ? "Deactivate Department"
                                            : "Activate Department"}
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}

export default Departments;