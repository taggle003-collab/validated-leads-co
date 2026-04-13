import { DollarSign, Shield, BarChart3 } from "lucide-react";

const SolutionSection = () => {
  return (
    <section className="py-24 relative">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom,_hsl(217_91%_60%_/_0.08),_transparent_60%)]" />
      <div className="container relative mx-auto px-4">
        <div className="text-center mb-16">
          <p className="text-accent text-sm font-semibold tracking-wider uppercase mb-3">The Solution</p>
          <h2 className="text-3xl sm:text-4xl font-bold mb-4">
            One dollar changes <span className="gradient-text">everything</span>
          </h2>
          <p className="text-muted-foreground max-w-xl mx-auto">
            A $1 paywall filters out noise and gives you a waitlist full of people ready to pay.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
          {[
            {
              icon: DollarSign,
              title: "$1 Intent Filter",
              description: "Anyone willing to pay even $1 is 10x more likely to become a paying customer.",
              gradient: "from-primary to-accent",
            },
            {
              icon: Shield,
              title: "Privacy-First",
              description: "Emails are never exposed. Send broadcasts through our secure system.",
              gradient: "from-accent to-neon-cyan",
            },
            {
              icon: BarChart3,
              title: "Real Analytics",
              description: "Track paid vs free signups. Know your true conversion rate before launch.",
              gradient: "from-neon-cyan to-primary",
            },
          ].map((item, i) => (
            <div key={i} className="glass rounded-2xl p-8 text-center hover:border-primary/30 transition-all duration-300 group">
              <div className={`inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br ${item.gradient} mb-6 group-hover:scale-110 transition-transform`}>
                <item.icon className="h-7 w-7 text-primary-foreground" />
              </div>
              <h3 className="text-xl font-semibold mb-3">{item.title}</h3>
              <p className="text-muted-foreground text-sm leading-relaxed">{item.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default SolutionSection;
