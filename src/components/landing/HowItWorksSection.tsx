const steps = [
  {
    number: "01",
    title: "Create your waitlist",
    description: "Set up your project in seconds. Add a name, description, and launch dates.",
  },
  {
    number: "02",
    title: "Share your link",
    description: "Send your unique waitlist page to your audience. They choose to pay $1 or join free.",
  },
  {
    number: "03",
    title: "Launch with confidence",
    description: "Identify your most engaged users. Send targeted updates. Launch to real demand.",
  },
];

const HowItWorksSection = () => {
  return (
    <section id="how-it-works" className="py-20 border-t border-border">
      <div className="max-w-2xl mx-auto px-6">
        <p className="text-xs tracking-[0.2em] uppercase text-muted-foreground mb-3 text-center">
          How It Works
        </p>
        <h2 className="text-2xl sm:text-3xl font-bold text-center text-foreground mb-14">
          Three steps to validated demand
        </h2>

        <div className="space-y-0">
          {steps.map((step, i) => (
            <div key={i} className="flex gap-6 py-6 border-b border-border last:border-0">
              <span className="text-xs font-mono text-muted-foreground pt-0.5 shrink-0">
                {step.number}
              </span>
              <div>
                <h3 className="text-sm font-semibold text-foreground mb-1">{step.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{step.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HowItWorksSection;
