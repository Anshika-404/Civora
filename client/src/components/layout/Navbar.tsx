import { useState } from "react";
import {
    ArrowRight,
    MapPin,
    Menu,
    X,
    LogOut,
} from "lucide-react";
import { Link, useNavigate, useLocation } from "react-router-dom";


interface User {
    id: string;
    name: string;
    email: string;
    role: "citizen" | "authority" | "admin";
}

function Navbar() {
    const navigate = useNavigate();

    const location = useLocation();

    const [isMenuOpen, setIsMenuOpen] = useState(false);

    const [user, setUser] = useState<User | null>(() => {
        const storedUser = localStorage.getItem("civoraUser");
        const token = localStorage.getItem("civoraToken");

        if (!storedUser || !token) return null;

        try {
            return JSON.parse(storedUser) as User;
        } catch {
            return null;
        }
    });

    const dashboardPath = user
        ? `/${user.role}/dashboard`
        : "/login";

    const handleLogout = () => {
        localStorage.removeItem("civoraToken");
        localStorage.removeItem("civoraUser");

        setUser(null);
        setIsMenuOpen(false);

        navigate("/");
    };

    const closeMenu = () => {
        setIsMenuOpen(false);
    };

    const handleSectionNavigation = (sectionId: string) => {
        setIsMenuOpen(false);

        if (location.pathname === "/") {
            document.getElementById(sectionId)?.scrollIntoView({
                behavior: "smooth",
            });
        } else {
            navigate("/", { state: { scrollTo: sectionId } });
        }
    };

    return (
        <nav className="relative border-b border-slate-100 bg-white px-6 py-5 md:px-16">

            <div className="flex items-center justify-between">

                {/* Logo */}
                <Link
                    to="/"
                    onClick={closeMenu}
                    className="flex items-center gap-2"
                >
                    <div className="rounded-xl bg-emerald-700 p-2 text-white">
                        <MapPin size={22} />
                    </div>

                    <span className="text-2xl font-bold tracking-tight">
                        civora<span className="text-emerald-700">.</span>
                    </span>
                </Link>

                {/* Desktop Navigation */}
                <div className="hidden items-center gap-9 text-sm font-medium text-slate-600 md:flex">
                    <a href="#home" className="transition hover:text-emerald-700">
                        Home
                    </a>

                    <a href="#about" className="transition hover:text-emerald-700">
                        About
                    </a>

                    <a href="#features" className="transition hover:text-emerald-700">
                        Features
                    </a>

                    <a href="#how-it-works" className="transition hover:text-emerald-700">
                        How It Works
                    </a>
                </div>

                {/* Desktop Authentication Actions */}
                <div className="hidden items-center gap-4 md:flex">

                    {user ? (
                        <>
                            <Link
                                to={dashboardPath}
                                className="text-sm font-semibold text-slate-700 transition hover:text-emerald-700"
                            >
                                Dashboard
                            </Link>

                            <button
                                onClick={handleLogout}
                                className="flex items-center gap-2 rounded-xl border border-red-100 bg-white px-5 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-50"
                            >
                                <LogOut size={16} />
                                Logout
                            </button>
                        </>
                    ) : (
                        <>
                            <Link
                                to="/login"
                                className="text-sm font-semibold transition hover:text-emerald-700"
                            >
                                Log in
                            </Link>

                            <Link
                                to="/register"
                                className="flex items-center gap-2 rounded-xl bg-emerald-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-800"
                            >
                                Get Started
                                <ArrowRight size={16} />
                            </Link>
                        </>
                    )}

                </div>

                {/* Mobile Menu Toggle */}
                <button
                    onClick={() => setIsMenuOpen(!isMenuOpen)}
                    className="rounded-lg p-2 text-slate-700 transition hover:bg-slate-100 md:hidden"
                    aria-label={isMenuOpen ? "Close menu" : "Open menu"}
                    aria-expanded={isMenuOpen}
                >
                    {isMenuOpen ? <X size={25} /> : <Menu size={25} />}
                </button>

            </div>

            {/* Mobile Navigation Menu */}
            {isMenuOpen && (
                <div className="absolute left-0 top-full z-50 w-full border-t border-slate-100 bg-white px-6 py-6 shadow-lg md:hidden">

                    {/* Navigation Links */}
                    <div className="flex flex-col gap-5 text-sm font-medium text-slate-600">

                        <a href="#home" onClick={closeMenu} className="hover:text-emerald-700">
                            Home
                        </a>

                        <a href="#about" onClick={closeMenu} className="hover:text-emerald-700">
                            About
                        </a>

                        <a href="#features" onClick={closeMenu} className="hover:text-emerald-700">
                            Features
                        </a>

                        <a href="#how-it-works" onClick={closeMenu} className="hover:text-emerald-700">
                            How It Works
                        </a>

                    </div>

                    <div className="my-5 border-t border-slate-100" />

                    {/* Mobile Authentication Actions */}
                    <div className="flex flex-col gap-3">

                        {user ? (
                            <>
                                <Link
                                    to={dashboardPath}
                                    onClick={closeMenu}
                                    className="rounded-xl bg-emerald-50 px-4 py-3 text-center text-sm font-semibold text-emerald-700"
                                >
                                    Go to Dashboard
                                </Link>

                                <button
                                    onClick={handleLogout}
                                    className="flex items-center justify-center gap-2 rounded-xl border border-red-100 px-4 py-3 text-sm font-semibold text-red-600 hover:bg-red-50"
                                >
                                    <LogOut size={16} />
                                    Logout
                                </button>
                            </>
                        ) : (
                            <>
                                <Link
                                    to="/login"
                                    onClick={closeMenu}
                                    className="rounded-xl border border-slate-200 px-4 py-3 text-center text-sm font-semibold text-slate-700"
                                >
                                    Log in
                                </Link>

                                <Link
                                    to="/register"
                                    onClick={closeMenu}
                                    className="flex items-center justify-center gap-2 rounded-xl bg-emerald-700 px-4 py-3 text-sm font-semibold text-white hover:bg-emerald-800"
                                >
                                    Get Started
                                    <ArrowRight size={16} />
                                </Link>
                            </>
                        )}

                    </div>

                </div>
            )}

        </nav>
    );
}

export default Navbar;