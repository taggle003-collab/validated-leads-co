import { Suspense, lazy, useState, useEffect } from "react";
import { HeroSection } from "@/components/ui/hero-section-1";
import CompanyMarquee from "@/components/landing/CompanyMarquee";
import { ArrowUpRight, X } from "lucide-react";

// Lazy load below-the-fold sections to keep the initial JS bundle small.
const ProductPreviewSection = lazy(() => import("@/components/landing/ProductPreviewSection"));
const SolutionSection = lazy(() => import("@/components/landing/SolutionSection"));
const HowItWorksSection = lazy(() => import("@/components/landing/HowItWorksSection"));
const TestimonialsSection = lazy(() => import("@/components/landing/TestimonialsSection"));
const PricingSection = lazy(() => import("@/components/landing/PricingSection"));
const Footer = lazy(() => import("@/components/landing/Footer"));

const SectionFallback = () => <div className="min-h-[40vh]" />;

const Index = () => {
  const [showBanner, setShowBanner] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (localStorage.getItem("bfp_banner_dismissed") !== "1") {
      setShowBanner(true);
    }
  }, []);

  const dismissBanner = () => {
    setShowBanner(false);
    try { localStorage.setItem("bfp_banner_dismissed", "1"); } catch {}
  };

  return (
    <div className="min-h-screen bg-background">
      {showBanner && (
        <div className="relative w-full bg-primary/10 border-b border-primary/20 animate-fade-in overflow-hidden">
          <div
            className="pointer-events-none absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-primary/15 to-transparent"
            style={{ animation: "shimmer 3s ease-in-out infinite" }}
          />
          <a
            href="https://buildfrompain.xyz"
            target="_blank"
            rel="noopener noreferrer"
            className="relative flex items-center justify-center gap-1.5 text-center text-xs sm:text-sm py-2 px-10 group"
          >
            <span className="text-muted-foreground">No idea yet? Find real pains on </span>
            <span className="text-primary font-semibold">BuildFromPain</span>
            <ArrowUpRight className="size-3.5 text-primary transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </a>
          <button
            onClick={dismissBanner}
            aria-label="Dismiss"
            className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-md text-muted-foreground hover:text-foreground hover:bg-foreground/5 transition-colors"
          >
            <X className="size-3.5" />
          </button>
          <style>{`@keyframes shimmer { 0% { transform: translateX(-100%); } 60%, 100% { transform: translateX(100%); } }`}</style>
        </div>
      )}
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


