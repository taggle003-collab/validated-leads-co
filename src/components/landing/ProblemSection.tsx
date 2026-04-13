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
    <section id="features" className="py-24">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <p className="text-muted-foreground text-xs font-medium tracking-widest uppercase mb-4">The Problem</p>
          <h2 className="text-3xl sm:text-4xl font-bold mb-4 text-foreground">
            Traditional waitlists are broken
          </h2>
          <p className="text-muted-foreground max-w-md mx-auto text-sm">
            Collecting emails is easy. Collecting real intent is not.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-px max-w-4xl mx-auto bg-border rounded-2xl overflow-hidden">
          {problems.map((problem, i) => (
            <div
              key={i}
              className="bg-background p-8 group hover:bg-card transition-colors duration-300"
            >
              <problem.icon className="h-5 w-5 text-muted-foreground mb-5 group-hover:text-foreground transition-colors" />
              <h3 className="text-sm font-semibold mb-2 text-foreground">{problem.title}</h3>
              <p className="text-muted-foreground text-sm leading-relaxed">{problem.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ProblemSection;
