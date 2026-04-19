import { useInView } from "@/hooks/useInView";

const steps = [
  {
    n: "01",
    title: "Create your project",
    desc: "Name it, describe it, pick a category. Live in under a minute — no setup, no config.",
  },
  {
    n: "02",
    title: "Share your link",
    desc: "Use our hosted page or connect a custom domain. Visitors choose $1 priority or free.",
  },
  {
    n: "03",
    title: "Read real signal",
    desc: "Track paid vs free, conversion, and revenue. Launch knowing exactly who will buy.",
  },
];

const HowItWorksSection = () => {
  const { ref, isVisible } = useInView();

  return (
    <section id="how-it-works" className="relative py-16 sm:py-24 border-t border-border">
      <div ref={ref} className="max-w-6xl mx-auto px-4 sm:px-6 md:px-10">
        <div className={`text-center mb-12 sm:mb-16 transition-all duration-700 ${isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"}`}>
          <p className="text-xs tracking-[0.15em] uppercase text-primary mb-4">How It Works</p>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-light leading-tight">
            Three steps to <span className="italic text-primary">validated</span> demand
          </h2>
        </div>

        <div className="grid md:grid-cols-3 gap-px bg-border rounded-xl overflow-hidden border border-border">
          {steps.map((s, i) => (
            <div
              key={s.n}
              className={`p-6 sm:p-8 bg-background flex flex-col gap-3 transition-all duration-500 ${isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"}`}
              style={{ transitionDelay: isVisible ? `${150 + i * 100}ms` : "0ms" }}
            >
              <span className="text-xs font-mono text-primary tracking-wider">{s.n}</span>
              <h3 className="text-lg sm:text-xl font-light text-foreground" style={{ fontFamily: "'Georgia', serif" }}>
                {s.title}
              </h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{s.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HowItWorksSection;
