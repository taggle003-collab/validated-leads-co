import { useInView } from "@/hooks/useInView";
import { Rocket, Share2, BarChart3 } from "lucide-react";

const steps = [
  {
    n: "01",
    id: 1,
    testimonial:
      "Create your project in under a minute. Name it, describe it, pick a category. Live instantly with no setup or config required.",
    author: "Create your project",
    role: "Launch a validated waitlist in 60 seconds",
    icon: <Rocket className="h-8 w-8" strokeWidth={1.5} />,
  },
  {
    n: "02",
    id: 2,
    testimonial:
      "Share your link anywhere. Use our hosted page or connect a custom domain. Visitors choose $1 priority access or join free.",
    author: "Share your link",
    role: "Hosted page or custom domain",
    icon: <Share2 className="h-8 w-8" strokeWidth={1.5} />,
  },
  {
    n: "03",
    id: 3,
    testimonial:
      "Read real signal: paid vs free, conversion rate, and revenue. Launch knowing exactly who will buy from day one.",
    author: "Read real signal",
    role: "Track conversion and revenue",
    icon: <BarChart3 className="h-8 w-8" strokeWidth={1.5} />,
  },
];

const HowItWorksSection = () => {
  const { ref, isVisible } = useInView();

  return (
    <section id="how-it-works" className="relative py-16 sm:py-24 border-t border-border overflow-hidden">
      <div ref={ref} className="max-w-6xl mx-auto px-4 sm:px-6 md:px-10">
        <div
          className={`text-center mb-12 sm:mb-16 transition-all duration-700 ${
            isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"
          }`}
        >
          <p className="text-xs tracking-[0.15em] uppercase text-primary mb-4">How It Works</p>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-light leading-tight">
            Three steps to <span className="italic text-primary">validated</span> demand
          </h2>
        </div>

        <div className="max-w-3xl mx-auto">
          <div className="space-y-4">
            {steps.map((s, i) => (
                <div
                  key={s.n}
                  className={`p-5 sm:p-6 rounded-xl border border-border bg-card/40 transition-all duration-500 ${
                    isVisible
                      ? "opacity-100 translate-x-0"
                      : "opacity-0 -translate-x-8"
                  }`}
                  style={{ transitionDelay: isVisible ? `${150 + i * 120}ms` : "0ms" }}
                >
                  <div className="flex items-start gap-4">
                    <span className="text-xs font-mono tracking-wider mt-1 text-primary">
                      {s.n}
                    </span>
                    <div className="flex-1">
                      <h3
                        className="text-lg sm:text-xl font-light text-foreground mb-1"
                        style={{ fontFamily: "'Georgia', serif" }}
                      >
                        {s.author}
                      </h3>
                      <p className="text-sm text-muted-foreground leading-relaxed">
                        {s.testimonial}
                      </p>
                    </div>
                  </div>
                </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default HowItWorksSection;
