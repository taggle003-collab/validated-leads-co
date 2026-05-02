import { Suspense, lazy } from "react";
import { HeroSection } from "@/components/ui/hero-section-1";
import CompanyMarquee from "@/components/landing/CompanyMarquee";

// Lazy load below-the-fold sections to keep the initial JS bundle small.
const ProductPreviewSection = lazy(() => import("@/components/landing/ProductPreviewSection"));
const SolutionSection = lazy(() => import("@/components/landing/SolutionSection"));
const HowItWorksSection = lazy(() => import("@/components/landing/HowItWorksSection"));
const TestimonialsSection = lazy(() => import("@/components/landing/TestimonialsSection"));
const PricingSection = lazy(() => import("@/components/landing/PricingSection"));
const Footer = lazy(() => import("@/components/landing/Footer"));

const SectionFallback = () => <div className="min-h-[40vh]" />;

const Index = () => {
  return (
    <div className="min-h-screen bg-background">
      <HeroSection />
      <CompanyMarquee />
      <Suspense fallback={<SectionFallback />}>
        <ProductPreviewSection />
        <SolutionSection />
        <HowItWorksSection />
        <TestimonialsSection />
        <PricingSection />
        <Footer />
      </Suspense>
    </div>
  );
};

export default Index;


