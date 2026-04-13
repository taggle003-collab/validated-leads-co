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
    <section className="py-24">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <p className="text-primary text-sm font-semibold tracking-wider uppercase mb-3">How It Works</p>
          <h2 className="text-3xl sm:text-4xl font-bold">
            Three steps to <span className="gradient-text">validated demand</span>
          </h2>
        </div>

        <div className="max-w-3xl mx-auto space-y-8">
          {steps.map((step, i) => (
            <div key={i} className="flex gap-6 items-start group">
              <div className="flex-shrink-0 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-accent text-primary-foreground font-bold text-lg group-hover:scale-110 transition-transform">
                {step.number}
              </div>
              <div className="pt-1">
                <h3 className="text-xl font-semibold mb-2">{step.title}</h3>
                <p className="text-muted-foreground leading-relaxed">{step.description}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default HowItWorksSection;
