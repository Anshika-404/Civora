import { useEffect, useMemo, useState } from "react";
import { Search, Users as UsersIcon, ArrowLeft, ShieldCheck } from "lucide-react";
import { Link } from "react-router-dom";
import {
    getAllUsers,
    updateUserRole,
} from "../../services/adminService";
import LogoutButton from "../../components/layout/LogoutButton";

interface User {
    _id: string;
    name: string;
    email: string;
    role: "citizen" | "authority" | "admin";
    createdAt?: string;
}

function Users() {
    const [users, setUsers] = useState<User[]>([]);
    const [search, setSearch] = useState("");
    const [roleFilter, setRoleFilter] = useState("all");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [updatingId, setUpdatingId] = useState<string | null>(null);

    const token = localStorage.getItem("civoraToken") || "";

    const fetchUsers = async () => {
        try {
            setLoading(true);
            setError("");

            const data = await getAllUsers(token);
            setUsers(data);
        } catch (err) {
            setError(err instanceof Error ? err.message : "Failed to fetch users.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    const handleRoleChange = async (
        userId: string,
        newRole: User["role"]
    ) => {
        const confirmed = window.confirm(
            `Are you sure you want to change this user's role to ${newRole}?`
        );

        if (!confirmed) return;

        try {
            setUpdatingId(userId);

            const updatedUser = await updateUserRole(userId, newRole, token);

            setUsers((prevUsers) =>
                prevUsers.map((user) =>
                    user._id === userId
                        ? { ...user, role: updatedUser.role }
                        : user
                )
            );
        } catch (err) {
            alert(err instanceof Error ? err.message : "Failed to update role.");
        } finally {
            setUpdatingId(null);
        }
    };

    const filteredUsers = useMemo(() => {
        return users.filter((user) => {
            const matchesSearch =
                user.name.toLowerCase().includes(search.toLowerCase()) ||
                user.email.toLowerCase().includes(search.toLowerCase());

            const matchesRole =
                roleFilter === "all" || user.role === roleFilter;

            return matchesSearch && matchesRole;
        });
    }, [users, search, roleFilter]);

    const roleCounts = {
        all: users.length,
        citizen: users.filter((user) => user.role === "citizen").length,
        authority: users.filter((user) => user.role === "authority").length,
        admin: users.filter((user) => user.role === "admin").length,
    };

    const getRoleStyle = (role: User["role"]) => {
        switch (role) {
            case "admin":
                return "bg-purple-50 text-purple-700";
            case "authority":
                return "bg-emerald-50 text-emerald-700";
            default:
                return "bg-blue-50 text-blue-700";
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
                            <UsersIcon size={27} />
                        </div>

                        <div>
                            <h1 className="text-2xl font-bold tracking-tight text-slate-900 md:text-3xl">
                                User Management
                            </h1>

                            <p className="mt-1 text-sm text-slate-500 md:text-base">
                                Manage platform users and their access roles.
                            </p>
                        </div>
                    </div>
                </div>

                <LogoutButton />
            </div>

            {/* Statistics */}
            <div className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-4">
                {[
                    { label: "Total Users", value: roleCounts.all },
                    { label: "Citizens", value: roleCounts.citizen },
                    { label: "Authorities", value: roleCounts.authority },
                    { label: "Admins", value: roleCounts.admin },
                ].map((item) => (
                    <div
                        key={item.label}
                       className="rounded-2xl border border-slate-100 bg-white p-3 shadow-sm sm:p-5"
                    >
                        <p className="text-sm text-slate-500">{item.label}</p>
                        <h2 className="mt-2 text-2xl font-bold text-slate-900">
                            {item.value}
                        </h2>
                    </div>
                ))}
            </div>

            {/* Users Section */}
            <div className="mt-8 rounded-2xl border border-slate-100 bg-white p-4 shadow-sm sm:p-6">

                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h2 className="text-xl font-bold text-slate-900">
                            Registered Users
                        </h2>
                        <p className="mt-1 text-sm text-slate-500">
                            View users and manage their roles.
                        </p>
                    </div>

                    <div className="flex items-center gap-2 rounded-xl bg-emerald-50 px-4 py-2 text-emerald-700">
                        <UsersIcon size={18} />
                        <span className="text-sm font-semibold">
                            {filteredUsers.length} Users
                        </span>
                    </div>
                </div>

                {/* Search and Filter */}
                <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                    <div className="relative flex-1">
                        <Search
                            size={19}
                            className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                        />

                        <input
                            type="text"
                            placeholder="Search by name or email..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="w-full rounded-xl border border-slate-200 py-3 pl-11 pr-4 text-sm outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-100"
                        />
                    </div>

                    <select
                        value={roleFilter}
                        onChange={(e) => setRoleFilter(e.target.value)}
                        className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-emerald-500"
                    >
                        <option value="all">All Roles</option>
                        <option value="citizen">Citizens</option>
                        <option value="authority">Authorities</option>
                        <option value="admin">Admins</option>
                    </select>
                </div>

                {/* User List */}
                <div className="mt-6 overflow-x-auto">
                    {loading ? (
                        <p className="py-10 text-center text-slate-500">
                            Loading users...
                        </p>
                    ) : error ? (
                        <p className="py-10 text-center text-red-500">
                            {error}
                        </p>
                    ) : filteredUsers.length === 0 ? (
                        <p className="py-10 text-center text-slate-500">
                            No users found.
                        </p>
                    ) : (
                        <table className="w-full min-w-[650px] text-left">
                            <thead>
                                <tr className="border-b border-slate-100 text-sm text-slate-500">
                                    <th className="px-4 py-4 font-semibold">User</th>
                                    <th className="px-4 py-4 font-semibold">Email</th>
                                    <th className="px-4 py-4 font-semibold">Current Role</th>
                                    <th className="px-4 py-4 font-semibold">Manage Role</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredUsers.map((user) => (
                                    <tr
                                        key={user._id}
                                        className="border-b border-slate-50 transition hover:bg-emerald-50/30"
                                    >
                                        <td className="px-4 py-5">
                                            <div className="flex items-center gap-3">
                                                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-100 font-bold text-emerald-700">
                                                    {user.name.charAt(0).toUpperCase()}
                                                </div>

                                                <span className="font-semibold text-slate-800">
                                                    {user.name}
                                                </span>
                                            </div>
                                        </td>

                                        <td className="px-4 py-5 text-sm text-slate-500">
                                            {user.email}
                                        </td>

                                        <td className="px-4 py-5">
                                            <span className={`rounded-full px-3 py-1.5 text-xs font-semibold capitalize ${getRoleStyle(user.role)}`}>
                                                {user.role}
                                            </span>
                                        </td>

                                        <td className="px-4 py-5">
                                            {user.role === "admin" ? (
                                                <span className="flex items-center gap-2 text-sm text-purple-600">
                                                    <ShieldCheck size={16} />
                                                    Protected
                                                </span>
                                            ) : (
                                                <select
                                                    value={user.role}
                                                    disabled={updatingId === user._id}
                                                    onChange={(e) =>
                                                        handleRoleChange(
                                                            user._id,
                                                            e.target.value as User["role"]
                                                        )
                                                    }
                                                    className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm outline-none transition focus:border-emerald-500 disabled:opacity-50"
                                                >
                                                    <option value="citizen">Citizen</option>
                                                    <option value="authority">Authority</option>
                                                </select>
                                            )}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>
        </div>
    );
}

export default Users;