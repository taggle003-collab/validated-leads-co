import { useInView } from "@/hooks/useInView";
import { cn } from "@/lib/utils";

const steps = [
  { number: "01", title: "Create your waitlist", description: "Set up your project in under a minute. Add a name, description, and optional $1 payment." },
  { number: "02", title: "Share your link", description: "Send your unique waitlist URL. Users choose to join free or pay $1 for priority access." },
  { number: "03", title: "Launch with confidence", description: "See who paid, who's engaged, and launch to validated demand — not vanity metrics." },
];

const HowItWorksSection = () => {
  const { ref, isVisible } = useInView();

  return (
    <section id="how-it-works" className="py-16 sm:py-20 md:py-24 border-t border-border">
      <div ref={ref} className="max-w-6xl mx-auto px-4 sm:px-6 md:px-10">
        <div className={`text-center mb-10 sm:mb-16 transition-all duration-700 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'}`}>
          <p className="text-xs tracking-[0.15em] uppercase text-primary mb-4 sm:mb-6">How It Works</p>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-light text-foreground leading-tight mx-auto" style={{ fontFamily: "'Georgia', 'Times New Roman', serif" }}>
            Three steps to <span className="italic text-primary glow-text">validated</span> demand
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-0 border border-border rounded-xl overflow-hidden">
          {steps.map((step, i) => (
            <div
              key={i}
              className={cn(
                "p-6 sm:p-8 md:p-10 bg-background transition-all duration-500 hover:bg-secondary/20",
                i < steps.length - 1 && "border-b md:border-b-0 md:border-r border-border",
                isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
              )}
              style={{ transitionDelay: isVisible ? `${200 + i * 150}ms` : '0ms' }}
            >
              <span className="text-xs font-mono text-primary mb-4 sm:mb-6 block">{step.number}</span>
              <h3 className="text-base font-medium text-foreground mb-2 sm:mb-3">{step.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{step.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HowItWorksSection;
