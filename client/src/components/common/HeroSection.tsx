import {
    ArrowRight,
    ShieldCheck,
    Users,
    ClipboardList,
    MessageCircle,
    CheckCircle2,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

interface HeroSectionProps {
    handleReportIssue: () => void;
}

function HeroSection({ handleReportIssue }: HeroSectionProps) {
    const navigate = useNavigate();

    return (
        <section id="home" className="overflow-x-clip px-6 py-20 md:px-16 md:py-28">
            <div className="mx-auto grid max-w-7xl items-center gap-16 md:grid-cols-2">

                {/* Left Content */}
                <div>
                    <div className="mb-7 inline-flex items-center gap-2 rounded-full bg-emerald-50 px-4 py-2 text-sm font-semibold text-emerald-800">
                        <ShieldCheck size={17} />
                        Building better communities together
                    </div>

                    <h1 className="text-5xl font-bold leading-[1.12] tracking-tight md:text-6xl lg:text-7xl">
                        Your city.
                        <br />
                        Your voice.
                        <br />
                        <span className="text-emerald-700">
                            Your impact.
                        </span>
                    </h1>

                    <p className="mt-7 max-w-lg text-lg leading-8 text-slate-500">
                        From potholes to broken streetlights, report local
                        problems, bring your community together, and make
                        your neighbourhood a better place to live.
                    </p>

                    <div className="mt-9 flex flex-wrap gap-4">
                        <button
                            onClick={handleReportIssue}
                            className="flex items-center gap-3 rounded-xl bg-emerald-700 px-7 py-4 font-semibold text-white shadow-lg shadow-emerald-900/10 transition duration-300 hover:-translate-y-1 hover:bg-emerald-800"
                        >
                            Report an Issue
                            <ArrowRight size={19} />
                        </button>

                        <button
                            onClick={() => navigate("/explore-issues")}
                            className="rounded-xl border border-slate-200 bg-white px-7 py-4 font-semibold transition hover:border-emerald-700 hover:text-emerald-700"
                        >
                            Explore Issues
                        </button>
                    </div>

                </div>

                {/* Right Visual - Civic Journey */}
                <div className="relative">
                    <div className="absolute -right-8 -top-8 h-40 w-40 rounded-full bg-emerald-200/50 blur-3xl"></div>

                    <div className="relative overflow-hidden rounded-[2rem] border border-emerald-100 bg-gradient-to-br from-white via-emerald-50 to-[#E4F1E7] p-6 md:p-10 shadow-xl shadow-emerald-900/5">

                        <div
                            className="absolute inset-0 opacity-30"
                            style={{
                                backgroundImage: "radial-gradient(#6B9B7A 1px, transparent 1px)",
                                backgroundSize: "22px 22px",
                            }}
                        />

                        <div className="relative">
                            <div className="mb-8">
                                <p className="text-xs font-bold uppercase tracking-[0.2em] text-emerald-700">
                                    How Civora Works
                                </p>

                                <h2 className="mt-2 text-3xl font-bold text-slate-900">
                                    Small actions.
                                    <br />
                                    Meaningful impact.
                                </h2>

                                <p className="mt-3 text-sm leading-6 text-slate-500">
                                    Every better neighbourhood starts with
                                    someone who cares enough to act.
                                </p>
                            </div>

                            {/* Journey Steps */}
                            <div className="space-y-4">

                                {/* Report */}
                                <div className="flex items-center gap-4 rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
                                    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
                                        <ClipboardList size={27} />
                                    </div>

                                    <div className="flex-1">
                                        <h3 className="font-bold text-slate-900">
                                            01. Report an Issue
                                        </h3>
                                        <p className="mt-1 text-sm text-slate-500">
                                            Share local problems with details and photos.
                                        </p>
                                    </div>

                                    <CheckCircle2 className="shrink-0 text-emerald-600" size={21} />
                                </div>

                                {/* Connect */}
                                <div className="flex items-center gap-4 rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
                                    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
                                        <MessageCircle size={27} />
                                    </div>

                                    <div className="flex-1">
                                        <h3 className="font-bold text-slate-900">
                                            02. Connect & Support
                                        </h3>
                                        <p className="mt-1 text-sm text-slate-500">
                                            Discuss issues and support your community.
                                        </p>
                                    </div>

                                    <CheckCircle2 className="shrink-0 text-emerald-600" size={21} />
                                </div>

                                {/* Resolve */}
                                <div className="flex items-center gap-4 rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
                                    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
                                        <ShieldCheck size={27} />
                                    </div>

                                    <div className="flex-1">
                                        <h3 className="font-bold text-slate-900">
                                            03. Track Progress
                                        </h3>
                                        <p className="mt-1 text-sm text-slate-500">
                                            Follow updates towards better neighbourhoods.
                                        </p>
                                    </div>

                                    <CheckCircle2 className="shrink-0 text-emerald-600" size={21} />
                                </div>

                            </div>

                            <div className="mt-6 flex items-center gap-3 rounded-2xl bg-emerald-800 p-4 text-white">
                                <Users size={23} />
                                <p className="text-sm font-medium">
                                    Better communities begin with your voice.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

            </div>
        </section>
    );
}

export default HeroSection;