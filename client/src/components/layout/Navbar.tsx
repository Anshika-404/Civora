import { ArrowRight, MapPin, Menu } from "lucide-react";
import { Link } from "react-router-dom";

function Navbar() {
    return (
        <>
            {/* Navbar */}

            <nav className="flex items-center justify-between px-6 md:px-16 py-5 bg-white border-b border-slate-100">

                <div className="flex items-center gap-2">
                    <div className="bg-emerald-700 text-white p-2 rounded-xl">
                        <MapPin size={22} />
                    </div>

                    <span className="text-2xl font-bold tracking-tight">
                        civora<span className="text-emerald-700">.</span>
                    </span>
                </div>

                <div className="hidden md:flex items-center gap-9 text-sm font-medium text-slate-600">
                    <a href="#home" className="hover:text-emerald-700 transition">Home</a>
                    <a href="#about" className="hover:text-emerald-700 transition">About</a>
                    <a href="#features" className="hover:text-emerald-700 transition">Features</a>
                    <a href="#how-it-works" className="hover:text-emerald-700 transition">How It Works</a>
                </div>

                <div className="hidden md:flex items-center gap-4">
                    <Link
                        to="/login"
                        className="text-sm font-semibold hover:text-emerald-700"
                    >
                        Log in
                    </Link>

                    <Link
                        to="/register"
                        className="bg-emerald-700 text-white px-5 py-3 rounded-xl text-sm font-semibold hover:bg-emerald-800 transition flex items-center gap-2"
                    >
                        Get Started
                        <ArrowRight size={16} />
                    </Link>
                </div>

                <button className="md:hidden p-2">
                    <Menu size={25} />
                </button>

            </nav>
        </>
    );
}

export default Navbar;