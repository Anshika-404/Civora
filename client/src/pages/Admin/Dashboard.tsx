import { Link } from "react-router-dom";
import { BarChart3, Users, Building2, FileText, ArrowRight } from "lucide-react";
import LogoutButton from "../../components/layout/LogoutButton";

const adminSections = [
  {
    title: "Analytics",
    description: "Monitor complaints and platform performance.",
    icon: BarChart3,
    path: "/admin/analytics",
  },
  {
    title: "User Management",
    description: "Manage citizens, authorities and administrators.",
    icon: Users,
    path: "/admin/users",
  },
  {
    title: "Departments",
    description: "Manage departments and assign authorities.",
    icon: Building2,
    path: "/admin/departments",
  },
  {
    title: "Complaints",
    description: "Monitor and manage all civic complaints.",
    icon: FileText,
    path: "/admin/complaints",
  },
];

const AdminDashboard = () => {
  return (
    <div className="mx-auto max-w-7xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">
            Admin Dashboard
          </h1>
          <p className="mt-2 text-slate-500">
            Manage Civora and monitor civic activities across the platform.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            to="/"
            className="rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:border-emerald-600 hover:text-emerald-700"
          >
            Home
          </Link>

          <LogoutButton />
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2">
        {adminSections.map((section) => {
          const Icon = section.icon;

          return (
            <Link
              key={section.title}
              to={section.path}
              className="group rounded-2xl border border-slate-100 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <div className="rounded-xl bg-emerald-50 p-3 text-emerald-700">
                  <Icon size={24} />
                </div>

                <ArrowRight
                  size={20}
                  className="text-slate-400 transition group-hover:translate-x-1"
                />
              </div>

              <h2 className="mt-5 text-xl font-semibold text-slate-900">
                {section.title}
              </h2>

              <p className="mt-2 text-sm text-slate-500">
                {section.description}
              </p>
            </Link>
          );
        })}
      </div>
    </div>
  );
};

export default AdminDashboard;