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
    <section className="py-24">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <p className="text-muted-foreground text-xs font-medium tracking-widest uppercase mb-4">The Solution</p>
          <h2 className="text-3xl sm:text-4xl font-bold mb-4 text-foreground">
            One dollar changes everything
          </h2>
          <p className="text-muted-foreground max-w-md mx-auto text-sm">
            A $1 paywall filters out noise and gives you a waitlist full of people ready to pay.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8 max-w-4xl mx-auto">
          {features.map((item, i) => (
            <div key={i} className="text-center group">
              <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-card mb-5 group-hover:border-muted-foreground/30 transition-colors">
                <item.icon className="h-4 w-4 text-muted-foreground" />
              </div>
              <h3 className="text-sm font-semibold mb-2 text-foreground">{item.title}</h3>
              <p className="text-muted-foreground text-sm leading-relaxed">{item.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default SolutionSection;
