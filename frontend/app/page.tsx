import Navbar from "@/components/Navbar";
import HeroSection from "@/components/HeroSection";
import DriftTypesSection from "@/components/DriftTypesSection";
import HowItWorksSection from "@/components/HowItWorksSection";
import FeaturesSection from "@/components/FeaturesSection";
import DriftReportDemo from "@/components/DriftReportDemo";
import PricingSection from "@/components/PricingSection";
import FAQSection from "@/components/FAQSection";
import CTASection from "@/components/CTASection";
import Footer from "@/components/Footer";
import RevealOnScroll from "@/components/RevealOnScroll";

export default function HomePage() {
  return (
    <>
      <Navbar />
      <main>
        <RevealOnScroll>
          <HeroSection />
        </RevealOnScroll>

        {/* Divider */}
        <RevealOnScroll>
          <div className="container">
            <div className="divider" style={{ margin: "10px 0 6px" }} />
          </div>
        </RevealOnScroll>

        <RevealOnScroll>
          <DriftTypesSection />
        </RevealOnScroll>

        <RevealOnScroll>
          <div className="container">
            <div className="divider" style={{ margin: "10px 0 6px" }} />
          </div>
        </RevealOnScroll>

        <RevealOnScroll>
          <HowItWorksSection />
        </RevealOnScroll>

        <RevealOnScroll>
          <div className="container">
            <div className="divider" style={{ margin: "10px 0 6px" }} />
          </div>
        </RevealOnScroll>

        <RevealOnScroll>
          <FeaturesSection />
        </RevealOnScroll>

        <RevealOnScroll>
          <div className="container">
            <div className="divider" style={{ margin: "10px 0 6px" }} />
          </div>
        </RevealOnScroll>

        <RevealOnScroll>
          <DriftReportDemo />
        </RevealOnScroll>

        <RevealOnScroll>
          <div className="container">
            <div className="divider" style={{ margin: "10px 0 6px" }} />
          </div>
        </RevealOnScroll>

        <RevealOnScroll>
          <PricingSection />
        </RevealOnScroll>

        <RevealOnScroll>
          <div className="container">
            <div className="divider" style={{ margin: "10px 0 6px" }} />
          </div>
        </RevealOnScroll>

        <RevealOnScroll>
          <FAQSection />
        </RevealOnScroll>

        <RevealOnScroll>
          <CTASection />
        </RevealOnScroll>
      </main>
      <RevealOnScroll>
        <Footer />
      </RevealOnScroll>
    </>
  );
}
