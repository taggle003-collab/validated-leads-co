import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";

const steps = [
  {
    number: "01",
    title: "Create your waitlist",
    description: "Set up your project in under a minute. Add a name, description, and optional payment.",
  },
  {
    number: "02",
    title: "Share your link",
    description: "Send your unique waitlist URL. Users choose to join free or pay $1 for priority access.",
  },
  {
    number: "03",
    title: "Launch with data",
    description: "See who paid, who's engaged, and launch to validated demand — not vanity metrics.",
  },
];

const HowItWorksSection = () => {
  return (
    <section id="how-it-works" className="py-24 border-t border-border">
      <div className="max-w-5xl mx-auto px-6">
        <div className="grid lg:grid-cols-2 gap-16 items-center">
          <div>
            <p className="text-xs font-medium tracking-[0.2em] uppercase text-primary mb-4">
              How It Works
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold text-foreground mb-4 leading-tight">
              Three steps to validated demand
            </h2>
            <p className="text-muted-foreground leading-relaxed mb-8">
              Stop guessing. Start measuring real intent from day one.
            </p>
            <Button size="lg" asChild>
              <Link to="/dashboard">
                Get started now
                <ArrowRight className="ml-2 size-4" />
              </Link>
            </Button>
          </div>

          <div className="space-y-0">
            {steps.map((step, i) => (
              <div
                key={i}
                className="group flex gap-6 py-8 border-b border-border last:border-0 first:pt-0"
              >
                <div className="shrink-0 h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center">
                  <span className="text-sm font-bold text-primary">{step.number}</span>
                </div>
                <div>
                  <h3 className="text-base font-semibold text-foreground mb-1.5">{step.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{step.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default HowItWorksSection;
