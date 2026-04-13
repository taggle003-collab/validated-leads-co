import { XCircle, AlertTriangle, TrendingDown } from "lucide-react";

const problems = [
  {
    icon: XCircle,
    title: "Fake signups everywhere",
    description: "Most waitlist users sign up with throwaway emails and never return.",
  },
  {
    icon: AlertTriangle,
    title: "Zero signal on demand",
    description: "You can't tell who's genuinely interested from who's just browsing.",
  },
  {
    icon: TrendingDown,
    title: "Misleading metrics",
    description: "10,000 signups means nothing if only 50 people actually care.",
  },
];

const ProblemSection = () => {
  return (
    <section id="features" className="py-20 border-t border-border">
      <div className="max-w-4xl mx-auto px-6">
        <p className="text-xs tracking-[0.2em] uppercase text-muted-foreground mb-3 text-center">
          The Problem
        </p>
        <h2 className="text-2xl sm:text-3xl font-bold text-center text-foreground mb-4">
          Traditional waitlists are broken
        </h2>
        <p className="text-sm text-muted-foreground text-center max-w-md mx-auto mb-14">
          Collecting emails is easy. Collecting real intent is not.
        </p>

        <div className="grid md:grid-cols-3 gap-6">
          {problems.map((problem, i) => (
            <div key={i} className="p-6 rounded-lg border border-border bg-card">
              <problem.icon className="h-4 w-4 text-muted-foreground mb-4" />
              <h3 className="text-sm font-semibold text-foreground mb-2">{problem.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{problem.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ProblemSection;
