import { HeroSection } from "@/components/ui/hero-section-1";
import SolutionSection from "@/components/landing/SolutionSection";
import ProductPreviewSection from "@/components/landing/ProductPreviewSection";
import HowItWorksSection from "@/components/landing/HowItWorksSection";
import PricingSection from "@/components/landing/PricingSection";
import Footer from "@/components/landing/Footer";

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      <HeroSection />
      <ProductPreviewSection />
      <SolutionSection />
      <HowItWorksSection />
      <PricingSection />
      <Footer />
    </div>
  );
};

export default Index;


