import { useInView } from "@/hooks/useInView";
import { StaggerTestimonials } from "@/components/ui/stagger-testimonials";

const stats = [
  { value: "2,400+", label: "Founders validated" },
  { value: "180k+", label: "Waitlist signups" },
  { value: "$92k", label: "Pre-revenue collected" },
  { value: "94%", label: "Would recommend" },
];

const TestimonialsSection = () => {
  const { ref, isVisible } = useInView();

  return (
    <section id="testimonials" className="relative py-16 sm:py-24 border-t border-border overflow-hidden">
      <div ref={ref} className="relative max-w-6xl mx-auto px-4 sm:px-6 md:px-10">
        <div className={`text-center mb-12 transition-all duration-700 ${isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"}`}>
          <p className="text-xs tracking-[0.15em] uppercase text-primary mb-4">Loved by founders</p>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-light leading-tight" style={{ fontFamily: "'Georgia', serif" }}>
            Real people. <span className="italic text-primary">Real validation.</span>
          </h2>
          <p className="text-sm text-muted-foreground mt-4">Click any card or use the arrows to browse.</p>
        </div>

        <div className={`grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6 mb-14 transition-all duration-700 delay-100 ${isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"}`}>
          {stats.map((s) => (
            <div
              key={s.label}
              className="rounded-xl border border-border bg-card/40 backdrop-blur-sm p-5 sm:p-6 text-center hover:border-primary/40 transition-colors"
            >
              <div className="text-2xl sm:text-3xl md:text-4xl font-light text-foreground tracking-tight">
                {s.value}
              </div>
              <div className="text-xs sm:text-sm text-muted-foreground mt-1.5">{s.label}</div>
            </div>
          ))}
        </div>

        <div className={`transition-all duration-700 delay-200 ${isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"}`}>
          <StaggerTestimonials />
        </div>
      </div>
    </section>
  );
};

export default TestimonialsSection;
