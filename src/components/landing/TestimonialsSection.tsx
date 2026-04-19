import { useInView } from "@/hooks/useInView";
import { StaggerTestimonials } from "@/components/ui/stagger-testimonials";

const TestimonialsSection = () => {
  const { ref, isVisible } = useInView();

  return (
    <section id="testimonials" className="relative py-16 sm:py-24 border-t border-border overflow-hidden">
      <div ref={ref} className="relative max-w-6xl mx-auto px-4 sm:px-6 md:px-10">
        <div className={`text-center mb-12 transition-all duration-700 ${isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"}`}>
          <p className={`text-xs tracking-[0.15em] uppercase text-primary mb-4 transition-all duration-500 ${isVisible ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-2"}`}>
            Loved by founders
          </p>
          <h2
            className="text-2xl sm:text-3xl md:text-4xl font-light leading-tight"
            style={{ fontFamily: "'Georgia', serif" }}
          >
            Real people. <span className="italic text-primary">Real validation.</span>
          </h2>
          <p className="text-sm text-muted-foreground mt-4">Click any card or use the arrows to browse.</p>
        </div>

        <div
          className={`transition-all duration-1000 ${
            isVisible ? "opacity-100 translate-y-0 scale-100" : "opacity-0 translate-y-10 scale-95"
          }`}
          style={{ transitionDelay: isVisible ? "250ms" : "0ms" }}
        >
          <StaggerTestimonials />
        </div>
      </div>
    </section>
  );
};

export default TestimonialsSection;
