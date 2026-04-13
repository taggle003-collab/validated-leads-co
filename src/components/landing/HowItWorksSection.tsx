const steps = [
  {
    number: "01",
    title: "Create your waitlist",
    description: "Set up your project in under a minute. Add a name, description, and optional $1 payment.",
  },
  {
    number: "02",
    title: "Share your link",
    description: "Send your unique waitlist URL. Users choose to join free or pay $1 for priority access.",
  },
  {
    number: "03",
    title: "Launch with confidence",
    description: "See who paid, who's engaged, and launch to validated demand — not vanity metrics.",
  },
];

const HowItWorksSection = () => {
  return (
    <section id="how-it-works" className="py-24 border-t border-border">
      <div className="max-w-6xl mx-auto px-6 md:px-10">
        <div className="text-center mb-16">
          <p className="text-xs tracking-[0.15em] uppercase text-primary mb-6">
            How It Works
          </p>
          <h2 className="text-3xl sm:text-4xl font-light text-foreground leading-tight mx-auto" style={{ fontFamily: "'Georgia', 'Times New Roman', serif" }}>
            Three steps to <span className="italic text-primary glow-text">validated</span> demand
          </h2>
        </div>

        <div className="grid md:grid-cols-3 gap-0 border border-border rounded-xl overflow-hidden">
          {steps.map((step, i) => (
            <div
              key={i}
              className={cn(
                "p-8 md:p-10 bg-background",
                i < steps.length - 1 && "border-b md:border-b-0 md:border-r border-border"
              )}
            >
              <span className="text-xs font-mono text-primary mb-6 block">{step.number}</span>
              <h3 className="text-base font-medium text-foreground mb-3">{step.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{step.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HowItWorksSection;

function cn(...classes: (string | boolean | undefined)[]) {
  return classes.filter(Boolean).join(' ');
}
