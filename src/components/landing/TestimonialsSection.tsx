import { useInView } from "@/hooks/useInView";
import { TypewriterTestimonials, type TypewriterTestimonial } from "@/components/ui/typewriter-testimonial";

const stats = [
  { value: "2,400+", label: "Founders validated" },
  { value: "180k+", label: "Waitlist signups" },
  { value: "$92k", label: "Pre-revenue collected" },
  { value: "94%", label: "Would recommend" },
];

const testimonials: TypewriterTestimonial[] = [
  {
    image: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?q=80&w=600&auto=format&fit=crop",
    text: "We collected 1,200 paid signups in 9 days. It told us exactly which feature to build first.",
    name: "Sara Lin",
    jobtitle: "Founder, Northwind AI",
  },
  {
    image: "https://images.unsplash.com/photo-1527980965255-d3b416303d12?q=80&w=600&auto=format&fit=crop",
    text: "Validated replaced three tools for us. The $1 filter is genius. Only serious people convert.",
    name: "Marcus Pereira",
    jobtitle: "Co-founder, Lumen Labs",
  },
  {
    image: "https://images.unsplash.com/photo-1633332755192-727a05c4013d?q=80&w=600&auto=format&fit=crop",
    text: "We launched on Product Hunt with a real audience that paid to be there. Day one revenue.",
    name: "Aiko Tanaka",
    jobtitle: "CEO, Hooli Tools",
  },
  {
    image: "https://images.unsplash.com/photo-1586297135537-94bc9ba060aa?q=80&w=600&auto=format&fit=crop",
    text: "Cut our pre-launch research time in half. The signal is real and the dashboard is beautiful.",
    name: "Emily White",
    jobtitle: "Project Lead, Stark",
  },
  {
    image: "https://images.unsplash.com/photo-1507003211169-0a6dd7228f2d?q=80&w=600&auto=format&fit=crop",
    text: "Best $1 our subscribers ever spent. Conversion data shaped our entire roadmap.",
    name: "David Lee",
    jobtitle: "Data Lead, Globex",
  },
  {
    image: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=600&auto=format&fit=crop",
    text: "I appreciate the continuous shipping. Privacy-first, fast, and built for founders.",
    name: "Sarah Chen",
    jobtitle: "Ops, Initech",
  },
  {
    image: "https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?q=80&w=600&auto=format&fit=crop",
    text: "Support is outstanding. Got my custom domain verified in minutes.",
    name: "Michael Brown",
    jobtitle: "Lead, Wayne Co",
  },
  {
    image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=600&auto=format&fit=crop",
    text: "Exactly what I needed. Ran three landing pages, killed two, doubled down on the winner.",
    name: "Chris Taylor",
    jobtitle: "Founder, Vandelay",
  },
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
          <p className="text-sm text-muted-foreground mt-4">Hover any card to reveal the full story.</p>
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
          <TypewriterTestimonials testimonials={testimonials} />
        </div>
      </div>
    </section>
  );
};

export default TestimonialsSection;
