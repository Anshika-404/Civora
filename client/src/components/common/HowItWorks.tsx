import { useNavigate } from "react-router-dom";

import {
  Camera,
  Users,
  CheckCircle2,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react'

const steps = [
  {
    number: '01',
    title: 'Report the Problem',
    description:
      'Spot something that needs attention? Upload a photograph, describe the problem, and mark its exact location.',
    icon: Camera,
    color: 'bg-blue-50 text-blue-600',
    details: ['Upload photographs', 'Add issue details', 'Pin the location'],
  },
  {
    number: '02',
    title: 'Bring People Together',
    description:
      'Let your community support reported issues. Collective participation helps highlight problems affecting more residents.',
    icon: Users,
    color: 'bg-amber-50 text-amber-600',
    details: ['Support existing reports', 'Share information', 'Build community awareness'],
  },
  {
    number: '03',
    title: 'Track the Resolution',
    description:
      'Authorities review and manage complaints. Follow progress, review resolution evidence, and share your feedback.',
    icon: CheckCircle2,
    color: 'bg-emerald-50 text-emerald-700',
    details: ['Track status updates', 'View resolution proof', 'Verify completed work'],
  },
]

function HowItWorks() {

  const navigate = useNavigate();

  const handleGetStarted = () => {
    const token = localStorage.getItem("civoraToken");
    const storedUser = localStorage.getItem("civoraUser");

    if (!token || !storedUser) {
      navigate("/register");
      return;
    }

    try {
      const user = JSON.parse(storedUser);

      if (user.role === "citizen") {
        navigate("/citizen/dashboard");
      } else if (user.role === "authority") {
        navigate("/authority/dashboard");
      } else if (user.role === "admin") {
        navigate("/admin/dashboard");
      } else {
        navigate("/register");
      }
    } catch {
      navigate("/register");
    }
  };

  return (
    <section
      id="how-it-works"
      className="bg-[#F8FAF7] py-24 px-6 md:px-16"
    >
      <div className="max-w-7xl mx-auto">

        {/* Heading */}
        <div className="text-center max-w-2xl mx-auto mb-16">

          <span className="text-emerald-700 font-semibold text-sm uppercase tracking-[0.2em]">
            Simple Process
          </span>

          <h2 className="text-4xl md:text-5xl font-bold text-slate-900 mt-5 leading-tight">
            Small actions.
            <br />
            <span className="text-emerald-700">
              Meaningful change.
            </span>
          </h2>

          <p className="text-slate-500 text-lg leading-8 mt-5">
            Making your neighbourhood better shouldn't be complicated.
            Three simple steps can turn a local concern into collective action.
          </p>

        </div>

        {/* Steps */}
        <div className="grid md:grid-cols-3 gap-7">

          {steps.map((step, index) => {
            const Icon = step.icon

            return (
              <div
                key={step.number}
                className="relative bg-white rounded-[2rem] p-8 border border-slate-100 hover:shadow-xl hover:-translate-y-2 transition duration-300"
              >

                {/* Step Number */}
                <div className="flex justify-between items-center">

                  <span className="text-5xl font-bold text-slate-100">
                    {step.number}
                  </span>

                  <div className={`p-4 rounded-2xl ${step.color}`}>
                    <Icon size={27} />
                  </div>

                </div>

                {/* Content */}
                <h3 className="text-2xl font-bold text-slate-900 mt-8">
                  {step.title}
                </h3>

                <p className="text-slate-500 leading-7 mt-4 min-h-28">
                  {step.description}
                </p>

                {/* Details */}
                <div className="border-t border-slate-100 pt-6 mt-5 space-y-4">

                  {step.details.map((detail) => (
                    <div
                      key={detail}
                      className="flex items-center gap-3"
                    >
                      <CheckCircle2
                        size={17}
                        className="text-emerald-600 shrink-0"
                      />

                      <span className="text-sm font-medium text-slate-600">
                        {detail}
                      </span>
                    </div>
                  ))}

                </div>

                {/* Connector */}
                {index !== steps.length - 1 && (
                  <div className="hidden lg:flex absolute -right-5 top-1/2 z-10 bg-emerald-700 text-white rounded-full p-2 shadow-lg">
                    <ArrowRight size={19} />
                  </div>
                )}

              </div>
            )
          })}

        </div>

        {/* Bottom Banner */}
        <div className="mt-12 bg-emerald-800 rounded-[2rem] p-8 md:p-12 flex flex-col lg:flex-row items-center lg:justify-between gap-8">

          <div className="flex items-center gap-5">

            <div className="bg-white/15 p-4 rounded-2xl">
              <ShieldCheck size={34} className="text-white" />
            </div>

            <div>
              <h3 className="text-white text-2xl font-bold">
                Every voice makes a difference.
              </h3>

              <p className="text-emerald-100 mt-2">
                Be part of a community that takes action.
              </p>
            </div>

          </div>

          <button
            onClick={handleGetStarted}
            className="bg-white text-emerald-800 px-7 py-4 rounded-xl font-semibold flex items-center gap-3 hover:bg-emerald-50 hover:-translate-y-1 transition whitespace-nowrap"
          >
            Get Started
            <ArrowRight size={19} />
          </button>

        </div>

      </div>
    </section>
  )
}

export default HowItWorks