import { useInView } from "@/hooks/useInView";
import problemImage from "@/assets/problem-vs-solution.webp";

const ProblemSection = () => {
  const { ref, isVisible } = useInView();

  return (
    <section id="problem" className="relative py-16 sm:py-24 border-t border-border overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_hsl(160_84%_39%_/_0.03),_transparent_60%)] pointer-events-none" />
      <div ref={ref} className="relative max-w-6xl mx-auto px-4 sm:px-6 md:px-10">
        <div className={`text-center mb-10 transition-all duration-700 ${isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"}`}>
          <p className="text-xs tracking-[0.15em] uppercase text-primary mb-4">The Problem</p>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-light leading-tight">
            Big numbers, <span className="italic text-primary glow-text">zero signal</span>
          </h2>
        </div>

        <div className={`relative rounded-2xl overflow-hidden border border-border bg-card/40 transition-all duration-700 ${isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}>
          <div className="absolute -inset-1 bg-gradient-to-br from-primary/5 to-transparent blur-2xl pointer-events-none" />
          <img
            src={problemImage}
            alt="Comparison: 10,000 unverified signups vs 312 paid validated signups"
            loading="lazy"
            decoding="async"
            sizes="(min-width: 1024px) 1024px, 100vw"
            width={1280}
            height={720}
            className="relative w-full h-auto"
          />
        </div>
      </div>
    </section>
  );
};

export default ProblemSection;
