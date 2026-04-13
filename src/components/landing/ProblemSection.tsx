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
    <section className="py-24 relative">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <p className="text-primary text-sm font-semibold tracking-wider uppercase mb-3">The Problem</p>
          <h2 className="text-3xl sm:text-4xl font-bold mb-4">
            Traditional waitlists are <span className="gradient-text">broken</span>
          </h2>
          <p className="text-muted-foreground max-w-xl mx-auto">
            Collecting emails is easy. Collecting real intent is not.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6 max-w-4xl mx-auto">
          {problems.map((problem, i) => (
            <div
              key={i}
              className="glass rounded-2xl p-6 hover:border-primary/30 transition-all duration-300 group"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-destructive/10 text-destructive mb-4 group-hover:scale-110 transition-transform">
                <problem.icon className="h-6 w-6" />
              </div>
              <h3 className="text-lg font-semibold mb-2">{problem.title}</h3>
              <p className="text-muted-foreground text-sm">{problem.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ProblemSection;
