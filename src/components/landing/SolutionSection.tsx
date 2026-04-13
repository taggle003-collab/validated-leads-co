import { DollarSign, Shield, BarChart3, Zap, Globe, Mail } from "lucide-react";

const features = [
  {
    icon: DollarSign,
    title: "$1 Paywall",
    description: "Anyone willing to pay $1 is 10x more likely to convert.",
  },
  {
    icon: BarChart3,
    title: "Real Analytics",
    description: "Track paid vs free signups and know your true conversion rate.",
  },
  {
    icon: Shield,
    title: "Privacy-First",
    description: "Emails are never exposed. Broadcast through our secure system.",
  },
  {
    icon: Zap,
    title: "Instant Setup",
    description: "Create a professional waitlist page in under 60 seconds.",
  },
  {
    icon: Globe,
    title: "Custom Branding",
    description: "Your logo, your colors. Every touchpoint feels like your brand.",
  },
  {
    icon: Mail,
    title: "Email Broadcasts",
    description: "Send targeted updates segmented by payment status.",
  },
];

const SolutionSection = () => {
  return (
    <section className="py-24 border-t border-border">
      <div className="max-w-6xl mx-auto px-6 md:px-10">
        <div className="text-center mb-16">
          <p className="text-xs tracking-[0.15em] uppercase text-primary mb-6">
            Features
          </p>
          <h2 className="text-3xl sm:text-4xl font-light text-foreground leading-tight mx-auto" style={{ fontFamily: "'Georgia', 'Times New Roman', serif" }}>
            Everything you need to <span className="italic text-primary glow-text">validate</span>
          </h2>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-px bg-border rounded-xl overflow-hidden border border-border">
          {features.map((item, i) => (
            <div key={i} className="p-8 bg-background hover:bg-secondary/30 transition-colors duration-300">
              <item.icon className="h-5 w-5 text-primary mb-5" />
              <h3 className="text-sm font-medium text-foreground mb-2">{item.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{item.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default SolutionSection;
