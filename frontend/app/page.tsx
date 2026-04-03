import Navbar from "@/components/Navbar";
import HeroSection from "@/components/HeroSection";
import DriftTypesSection from "@/components/DriftTypesSection";
import HowItWorksSection from "@/components/HowItWorksSection";
import FeaturesSection from "@/components/FeaturesSection";
import DriftReportDemo from "@/components/DriftReportDemo";
import PricingSection from "@/components/PricingSection";
import CTASection from "@/components/CTASection";
import Footer from "@/components/Footer";

export default function HomePage() {
  return (
    <>
      <Navbar />
      <main>
        <HeroSection />

        {/* Divider */}
        <div className="container">
          <div className="divider" style={{ margin: "10px 0 6px" }} />
        </div>

        <DriftTypesSection />

        <div className="container">
          <div className="divider" style={{ margin: "10px 0 6px" }} />
        </div>

        <HowItWorksSection />

        <div className="container">
          <div className="divider" style={{ margin: "10px 0 6px" }} />
        </div>

        <FeaturesSection />

        <div className="container">
          <div className="divider" style={{ margin: "10px 0 6px" }} />
        </div>

        <DriftReportDemo />

        <div className="container">
          <div className="divider" style={{ margin: "10px 0 6px" }} />
        </div>

        <PricingSection />

        <CTASection />
      </main>
      <Footer />
    </>
  );
}
