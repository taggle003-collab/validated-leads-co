import { Suspense, lazy } from "react";
import { HeroSection } from "@/components/ui/hero-section-1";
import CompanyMarquee from "@/components/landing/CompanyMarquee";
import { ArrowUpRight } from "lucide-react";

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
      <a
        href="https://buildfrompain.xyz"
        target="_blank"
        rel="noopener noreferrer"
        className="block w-full bg-primary/10 hover:bg-primary/15 border-b border-primary/20 text-center text-xs sm:text-sm py-2 px-4 transition-colors group"
      >
        <span className="text-muted-foreground">No idea to validate yet? Find real pains people want solved on </span>
        <span className="text-primary font-semibold">BuildFromPain</span>
        <ArrowUpRight className="inline-block ml-1 size-3.5 text-primary transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
      </a>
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


