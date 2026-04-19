import { useInView } from "@/hooks/useInView";
import { Star } from "lucide-react";

const stats = [
  { value: "2,400+", label: "Founders validated" },
  { value: "180k+", label: "Waitlist signups" },
  { value: "$92k", label: "Pre-revenue collected" },
  { value: "94%", label: "Would recommend" },
];

const companies = [
  "Acme", "Lumen", "Northwind", "Globex", "Initech", "Hooli",
  "Stark", "Wayne", "Umbrella", "Soylent", "Vandelay", "Pied Piper",
];

const testimonials = [
  {
    quote: "We collected 1,200 paid signups in 9 days. It told us exactly which feature to build first.",
    name: "Sara Lin",
    role: "Founder, Northwind AI",
    initials: "SL",
  },
  {
    quote: "Validated replaced three tools for us. The $1 filter is genius — only serious people convert.",
    name: "Marcus Pereira",
    role: "Co-founder, Lumen Labs",
    initials: "MP",
  },
  {
    quote: "We launched on Product Hunt with a real audience that paid to be there. Day one revenue.",
    name: "Aiko Tanaka",
    role: "CEO, Hooli Tools",
    initials: "AT",
  },
];

const TestimonialsSection = () => {
  const { ref, isVisible } = useInView();

  return (
    <section id="testimonials" className="relative py-16 sm:py-24 border-t border-border overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_hsl(160_84%_39%_/_0.05),_transparent_60%)] pointer-events-none" />

      <div ref={ref} className="relative max-w-6xl mx-auto px-4 sm:px-6 md:px-10">
        {/* Header */}
        <div className={`text-center mb-12 transition-all duration-700 ${isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"}`}>
          <p className="text-xs tracking-[0.15em] uppercase text-primary mb-4">Loved by founders</p>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-light leading-tight">
            Real people. <span className="italic text-primary glow-text">Real validation.</span>
          </h2>
        </div>

        {/* Stats */}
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

        {/* Testimonials grid */}
        <div className={`grid md:grid-cols-3 gap-4 sm:gap-6 mb-14 transition-all duration-700 delay-200 ${isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"}`}>
          {testimonials.map((t) => (
            <figure
              key={t.name}
              className="relative rounded-xl border border-border bg-card/40 backdrop-blur-sm p-6 flex flex-col gap-4 hover:border-primary/40 transition-colors"
            >
              <div className="flex gap-0.5 text-primary" aria-label="5 out of 5 stars">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="h-3.5 w-3.5 fill-current" />
                ))}
              </div>
              <blockquote className="text-sm sm:text-base text-foreground/90 leading-relaxed">
                "{t.quote}"
              </blockquote>
              <figcaption className="flex items-center gap-3 mt-auto">
                <div className="h-9 w-9 rounded-full bg-gradient-to-br from-primary/30 to-accent/20 border border-primary/20 flex items-center justify-center text-xs font-medium text-foreground">
                  {t.initials}
                </div>
                <div>
                  <div className="text-sm font-medium text-foreground">{t.name}</div>
                  <div className="text-xs text-muted-foreground">{t.role}</div>
                </div>
              </figcaption>
            </figure>
          ))}
        </div>

        {/* Company marquee */}
        <div className={`transition-all duration-700 delay-300 ${isVisible ? "opacity-100" : "opacity-0"}`}>
          <p className="text-center text-xs tracking-[0.15em] uppercase text-muted-foreground mb-6">
            Trusted by teams building with
          </p>
          <div className="marquee-mask overflow-hidden">
            <div className="flex w-max animate-marquee gap-12 sm:gap-16">
              {[...companies, ...companies].map((name, i) => (
                <span
                  key={`${name}-${i}`}
                  className="text-lg sm:text-xl font-serif italic text-muted-foreground/70 hover:text-foreground transition-colors whitespace-nowrap"
                >
                  {name}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default TestimonialsSection;
