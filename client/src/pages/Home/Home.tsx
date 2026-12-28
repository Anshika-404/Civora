import Navbar from '../../components/layout/Navbar';
import HeroSection from '../../components/common/HeroSection';
import AboutSection from '../../components/common/AboutSection';
import HowItWorks from '../../components/common/HowItWorks';
import CoreFeatures from "../../components/common/CoreFeatures";
import Footer from "../../components/common/Footer";
import MapView from "../../components/common/MapView";
import { useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";


function Home() {

  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const sectionId = location.state?.scrollTo;

    if (sectionId) {
      // Wait for the Home page to render before scrolling
      setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({
          behavior: "smooth",
        });
      }, 100);

      // Clear navigation state after scrolling
      navigate("/", { replace: true, state: null });
    }
  }, [location, navigate]);

  const handleReportIssue = () => {
    const token = localStorage.getItem("civoraToken");
    const storedUser = localStorage.getItem("civoraUser");

    if (!token || !storedUser) {
      navigate("/login");
      return;
    }

    try {
      const user = JSON.parse(storedUser);

      if (user.role === "citizen") {
        navigate("/citizen/report");
      } else if (user.role === "authority") {
        navigate("/authority/dashboard");
      } else if (user.role === "admin") {
        navigate("/admin/dashboard");
      } else {
        navigate("/login");
      }
    } catch {
      navigate("/login");
    }
  };

  return (
    <>

      <div className="min-h-screen bg-[#F8FAF7] text-slate-900">

        <Navbar />

        <HeroSection handleReportIssue={handleReportIssue} />

        <AboutSection />
        <CoreFeatures />
        <HowItWorks />
        <MapView />
        <Footer />

      </div>

    </>
  )
}

export default Home