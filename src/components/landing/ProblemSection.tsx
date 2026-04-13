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
        <p className="text-xs tracking-[0.15em] uppercase text-primary mb-6">
          The Problem
        </p>
        <div className="grid lg:grid-cols-[1fr_1.5fr] gap-16">
          <div>
            <h2 className="text-3xl sm:text-4xl font-light text-foreground leading-tight" style={{ fontFamily: "'Georgia', 'Times New Roman', serif" }}>
              Traditional waitlists are <span className="italic">broken</span>
            </h2>
          </div>
          <div className="space-y-0">
            {problems.map((problem, i) => (
              <div
                key={i}
                className="flex gap-5 py-7 border-b border-border last:border-0 first:pt-0"
              >
                <div className="shrink-0 mt-0.5">
                  <problem.icon className="h-[18px] w-[18px] text-muted-foreground" />
                </div>
                <div>
                  <h3 className="text-sm font-medium text-foreground mb-1.5">{problem.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{problem.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default ProblemSection;
