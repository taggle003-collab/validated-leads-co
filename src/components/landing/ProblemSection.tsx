import { XCircle, AlertTriangle, TrendingDown } from "lucide-react";

const problems = [
  {
    icon: XCircle,
    title: "Fake signups everywhere",
    stat: "90%",
    statLabel: "are inactive",
    description: "Most waitlist users sign up with throwaway emails and never come back.",
  },
  {
    icon: AlertTriangle,
    title: "Zero signal on demand",
    stat: "0",
    statLabel: "intent data",
    description: "You can't tell who's genuinely interested versus casually browsing.",
  },
  {
    icon: TrendingDown,
    title: "Misleading metrics",
    stat: "10K",
    statLabel: "vanity signups",
    description: "10,000 signups means nothing when only 50 people would actually pay.",
  },
];

const ProblemSection = () => {
  return (
    <section id="features" className="py-24 border-t border-border">
      <div className="max-w-5xl mx-auto px-6">
        <div className="max-w-2xl mb-16">
          <p className="text-xs font-medium tracking-[0.2em] uppercase text-primary mb-4">
            The Problem
          </p>
          <h2 className="text-3xl sm:text-4xl font-bold text-foreground mb-4 leading-tight">
            Traditional waitlists give you numbers, not answers
          </h2>
          <p className="text-muted-foreground leading-relaxed">
            You're collecting emails, not intent. There's a better way to know if people will pay.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {problems.map((problem, i) => (
            <div
              key={i}
              className="group p-6 rounded-2xl border border-border bg-card hover:border-primary/20 transition-all duration-300"
            >
              <div className="flex items-center justify-between mb-6">
                <div className="h-10 w-10 rounded-xl bg-destructive/10 flex items-center justify-center">
                  <problem.icon className="h-5 w-5 text-destructive" />
                </div>
                <div className="text-right">
                  <p className="text-2xl font-bold text-foreground">{problem.stat}</p>
                  <p className="text-xs text-muted-foreground">{problem.statLabel}</p>
                </div>
              </div>
              <h3 className="text-base font-semibold text-foreground mb-2">{problem.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{problem.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ProblemSection;
