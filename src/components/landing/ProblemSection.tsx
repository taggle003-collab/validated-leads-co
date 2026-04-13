import { XCircle, AlertTriangle, TrendingDown } from "lucide-react";

const problems = [
  {
    icon: XCircle,
    title: "Fake signups everywhere",
    description: "Most waitlist users sign up with throwaway emails and never return. You're building on sand.",
  },
  {
    icon: AlertTriangle,
    title: "Zero signal on demand",
    description: "You can't tell who's genuinely interested from who's casually browsing.",
  },
  {
    icon: TrendingDown,
    title: "Misleading metrics",
    description: "10,000 signups means nothing when only 50 people would actually pay for your product.",
  },
];

const ProblemSection = () => {
  return (
    <section id="features" className="py-24 border-t border-border">
      <div className="max-w-6xl mx-auto px-6 md:px-10">
        <div className="text-center mb-16">
          <p className="text-xs tracking-[0.15em] uppercase text-primary mb-6">
            The Problem
          </p>
          <h2 className="text-3xl sm:text-4xl font-light text-foreground leading-tight mx-auto" style={{ fontFamily: "'Georgia', 'Times New Roman', serif" }}>
            Traditional waitlists are <span className="italic text-primary glow-text">broken</span>
          </h2>
        </div>

        <div className="grid sm:grid-cols-3 gap-px bg-border rounded-xl overflow-hidden border border-border">
          {problems.map((problem, i) => (
            <div key={i} className="p-8 bg-background">
              <problem.icon className="h-5 w-5 text-muted-foreground mb-5" />
              <h3 className="text-sm font-medium text-foreground mb-2">{problem.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{problem.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ProblemSection;
