import { DollarSign, Shield, BarChart3 } from "lucide-react";

const features = [
  {
    icon: DollarSign,
    title: "$1 Intent Filter",
    description: "Anyone willing to pay even $1 is 10x more likely to become a paying customer.",
  },
  {
    icon: Shield,
    title: "Privacy-First",
    description: "Emails are never exposed. Send broadcasts through our secure system.",
  },
  {
    icon: BarChart3,
    title: "Real Analytics",
    description: "Track paid vs free signups. Know your true conversion rate before launch.",
  },
];

const SolutionSection = () => {
  return (
    <section className="py-20 border-t border-border">
      <div className="max-w-4xl mx-auto px-6">
        <p className="text-xs tracking-[0.2em] uppercase text-muted-foreground mb-3 text-center">
          The Solution
        </p>
        <h2 className="text-2xl sm:text-3xl font-bold text-center text-foreground mb-4">
          One dollar changes everything
        </h2>
        <p className="text-sm text-muted-foreground text-center max-w-md mx-auto mb-14">
          A $1 paywall filters out noise and gives you a waitlist full of people ready to pay.
        </p>

        <div className="grid md:grid-cols-3 gap-6">
          {features.map((item, i) => (
            <div key={i} className="p-6 rounded-lg border border-border bg-card text-center">
              <div className="inline-flex h-9 w-9 items-center justify-center rounded-md border border-border mb-4">
                <item.icon className="h-4 w-4 text-muted-foreground" />
              </div>
              <h3 className="text-sm font-semibold text-foreground mb-2">{item.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{item.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default SolutionSection;
