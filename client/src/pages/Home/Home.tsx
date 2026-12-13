import AboutSection from '../../components/common/AboutSection'
import HowItWorks from '../../components/common/HowItWorks'
import CoreFeatures from "../../components/common/CoreFeatures";
import ImpactStats from "../../components/common/ImpactStats";
import Footer from "../../components/common/Footer";

import {
  ArrowRight,
  MapPin,
  ShieldCheck,
  Users,
  Menu,
} from 'lucide-react'

function Home() {
  return (
    <div className="min-h-screen bg-[#F8FAF7] text-slate-900">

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
          <button className="text-sm font-semibold hover:text-emerald-700">
            Log in
          </button>

          <button className="bg-emerald-700 text-white px-5 py-3 rounded-xl text-sm font-semibold hover:bg-emerald-800 transition flex items-center gap-2">
            Get Started
            <ArrowRight size={16} />
          </button>
        </div>

        <button className="md:hidden p-2">
          <Menu size={25} />
        </button>

      </nav>


      {/* Hero Section */}
      <section id="home" className="px-6 md:px-16 py-20 md:py-28">

        <div className="max-w-7xl mx-auto grid md:grid-cols-2 gap-16 items-center">

          {/* Left Content */}
          <div>

            <div className="inline-flex items-center gap-2 bg-emerald-50 text-emerald-800 px-4 py-2 rounded-full text-sm font-semibold mb-7">
              <ShieldCheck size={17} />
              Building better communities together
            </div>

            <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold leading-[1.12] tracking-tight">
              Your city.
              <br />
              Your voice.
              <br />
              <span className="text-emerald-700">
                Your impact.
              </span>
            </h1>

            <p className="text-slate-500 text-lg leading-8 mt-7 max-w-lg">
              From potholes to broken streetlights, report local
              problems, bring your community together, and make
              your neighbourhood a better place to live.
            </p>

            <div className="flex flex-wrap gap-4 mt-9">

              <button className="bg-emerald-700 text-white px-7 py-4 rounded-xl font-semibold flex items-center gap-3 hover:bg-emerald-800 hover:-translate-y-1 transition duration-300 shadow-lg shadow-emerald-900/10">
                Report an Issue
                <ArrowRight size={19} />
              </button>

              <button className="bg-white border border-slate-200 px-7 py-4 rounded-xl font-semibold hover:border-emerald-700 hover:text-emerald-700 transition">
                Explore Issues
              </button>

            </div>

            <div className="flex items-center gap-8 mt-12">

              <div className="flex items-center gap-3">
                <div className="bg-emerald-100 p-3 rounded-xl">
                  <Users className="text-emerald-700" size={22} />
                </div>

                <div>
                  <p className="font-bold text-xl">Community</p>
                  <p className="text-xs text-slate-500">Driven solutions</p>
                </div>
              </div>

              <div className="h-12 w-px bg-slate-200"></div>

              <div className="flex items-center gap-3">
                <div className="bg-emerald-100 p-3 rounded-xl">
                  <ShieldCheck className="text-emerald-700" size={22} />
                </div>

                <div>
                  <p className="font-bold text-xl">Transparent</p>
                  <p className="text-xs text-slate-500">Issue tracking</p>
                </div>
              </div>

            </div>

          </div>


          {/* Right Visual */}
          <div className="relative">

            <div className="absolute -top-8 -right-8 w-40 h-40 bg-emerald-200/50 rounded-full blur-3xl"></div>

            <div className="relative bg-[#E8F1E9] rounded-[2rem] p-5 md:p-8 min-h-[430px] flex items-center justify-center overflow-hidden">

              <div className="absolute inset-0 opacity-30"
                style={{
                  backgroundImage: 'radial-gradient(#6B9B7A 1px, transparent 1px)',
                  backgroundSize: '22px 22px',
                }}
              />

              {/* Map Illustration */}
              <div className="relative bg-white rounded-3xl shadow-xl p-5 w-full max-w-md">

                <div className="flex justify-between items-center mb-6">
                  <div>
                    <p className="text-xs text-slate-400 font-medium">
                      COMMUNITY OVERVIEW
                    </p>
                    <h3 className="text-xl font-bold mt-1">
                      Local Issues
                    </h3>
                  </div>

                  <div className="bg-emerald-50 text-emerald-700 p-3 rounded-xl">
                    <MapPin size={22} />
                  </div>
                </div>

                <div className="relative bg-[#EAF1EB] rounded-2xl h-52 overflow-hidden">

                  <div className="absolute top-10 left-0 w-full h-5 bg-white rotate-12"></div>
                  <div className="absolute top-28 left-0 w-full h-6 bg-white -rotate-12"></div>
                  <div className="absolute left-20 top-0 h-full w-5 bg-white rotate-12"></div>
                  <div className="absolute right-20 top-0 h-full w-5 bg-white -rotate-12"></div>

                  <div className="absolute top-7 left-12 bg-red-500 text-white p-2 rounded-full shadow-lg">
                    <MapPin size={17} />
                  </div>

                  <div className="absolute bottom-8 right-16 bg-amber-500 text-white p-2 rounded-full shadow-lg">
                    <MapPin size={17} />
                  </div>

                  <div className="absolute top-20 right-12 bg-emerald-600 text-white p-2 rounded-full shadow-lg">
                    <MapPin size={17} />
                  </div>

                </div>

                <div className="grid grid-cols-3 gap-3 mt-5">

                  <div className="bg-red-50 rounded-xl p-3">
                    <p className="text-2xl font-bold text-red-600">12</p>
                    <p className="text-xs text-slate-500 mt-1">Reported</p>
                  </div>

                  <div className="bg-amber-50 rounded-xl p-3">
                    <p className="text-2xl font-bold text-amber-600">08</p>
                    <p className="text-xs text-slate-500 mt-1">In Progress</p>
                  </div>

                  <div className="bg-emerald-50 rounded-xl p-3">
                    <p className="text-2xl font-bold text-emerald-600">24</p>
                    <p className="text-xs text-slate-500 mt-1">Resolved</p>
                  </div>

                </div>

              </div>

            </div>

            {/* Floating Card */}
            <div className="absolute -bottom-6 -left-5 md:-left-10 bg-white rounded-2xl shadow-xl p-4 flex items-center gap-3">

              <div className="bg-emerald-100 p-3 rounded-xl">
                <ShieldCheck className="text-emerald-700" size={23} />
              </div>

              <div>
                <p className="font-bold text-sm">Community Powered</p>
                <p className="text-xs text-slate-500">
                  Every voice matters.
                </p>
              </div>

            </div>

          </div>

        </div>

      </section>
     
      <AboutSection/>
      <CoreFeatures />
      <ImpactStats />
      <HowItWorks/>
      <Footer />

    </div>
  )
}

export default Home