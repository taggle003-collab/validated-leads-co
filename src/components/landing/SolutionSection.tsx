import { DollarSign, Shield, BarChart3, Zap, Globe, Mail } from "lucide-react";

const features = [
  {
    icon: DollarSign,
    title: "$1 Paywall",
    description: "Anyone willing to pay $1 is 10x more likely to convert to a paying customer.",
  },
  {
    icon: BarChart3,
    title: "Real Analytics",
    description: "Track paid vs free signups. Know your true conversion rate before you write a single line of code.",
  },
  {
    icon: Shield,
    title: "Privacy-First",
    description: "Emails are never exposed. Broadcast updates through our secure, built-in system.",
  },
  {
    icon: Zap,
    title: "Instant Setup",
    description: "Create a professional waitlist page in under 60 seconds. No coding required.",
  },
  {
    icon: Globe,
    title: "Custom Branding",
    description: "Your logo, your colors. Every touchpoint looks and feels like your brand.",
  },
  {
    icon: Mail,
    title: "Email Broadcasts",
    description: "Send targeted updates to your most engaged users. Segment by payment status.",
  },
];

const SolutionSection = () => {
  return (
    <section className="py-24 border-t border-border">
      <div className="max-w-5xl mx-auto px-6">
        <div className="max-w-2xl mx-auto text-center mb-16">
          <p className="text-xs font-medium tracking-[0.2em] uppercase text-primary mb-4">
            The Solution
          </p>
          <h2 className="text-3xl sm:text-4xl font-bold text-foreground mb-4 leading-tight">
            One dollar changes everything
          </h2>
          <p className="text-muted-foreground leading-relaxed max-w-lg mx-auto">
            A micro-paywall filters out noise and gives you a waitlist full of people ready to pay.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-px bg-border rounded-2xl overflow-hidden border border-border">
          {features.map((item, i) => (
            <div key={i} className="p-8 bg-card hover:bg-secondary/50 transition-colors duration-200">
              <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center mb-5">
                <item.icon className="h-5 w-5 text-primary" />
              </div>
              <h3 className="text-base font-semibold text-foreground mb-2">{item.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{item.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default SolutionSection;
