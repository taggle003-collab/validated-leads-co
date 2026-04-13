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
    <section id="how-it-works" className="py-24">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <p className="text-muted-foreground text-xs font-medium tracking-widest uppercase mb-4">How It Works</p>
          <h2 className="text-3xl sm:text-4xl font-bold text-foreground">
            Three steps to validated demand
          </h2>
        </div>

        <div className="max-w-2xl mx-auto space-y-0">
          {steps.map((step, i) => (
            <div key={i} className="flex gap-6 items-start group py-6 border-b border-border last:border-0">
              <span className="text-xs font-mono text-muted-foreground pt-1 flex-shrink-0">
                {step.number}
              </span>
              <div>
                <h3 className="text-sm font-semibold mb-1 text-foreground">{step.title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">{step.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HowItWorksSection;
