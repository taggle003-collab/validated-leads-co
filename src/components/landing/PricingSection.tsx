import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { Check } from "lucide-react";

const PricingSection = () => {
  return (
    <section id="pricing" className="py-24 border-t border-border">
      <div className="max-w-6xl mx-auto px-6 md:px-10">
        <div className="text-center mb-16">
          <p className="text-xs tracking-[0.15em] uppercase text-primary mb-6">
            Pricing
          </p>
          <h2 className="text-3xl sm:text-4xl font-light text-foreground leading-tight mx-auto" style={{ fontFamily: "'Georgia', 'Times New Roman', serif" }}>
            Simple, <span className="italic text-primary glow-text">transparent</span> pricing
          </h2>
        </div>

        <div className="grid md:grid-cols-2 gap-px bg-border rounded-xl overflow-hidden border border-border max-w-2xl mx-auto">
          {/* Free */}
          <div className="p-8 md:p-10 bg-background flex flex-col">
            <p className="text-xs text-muted-foreground uppercase tracking-wider mb-4">Starter</p>
            <p className="text-4xl font-light text-foreground mb-1" style={{ fontFamily: "'Georgia', 'Times New Roman', serif" }}>$0</p>
            <p className="text-sm text-muted-foreground mb-8">Free forever</p>
            <ul className="space-y-3 mb-10 flex-1">
              {[
                "Unlimited free signups",
                "Basic analytics",
                "Email broadcasts",
                "Public waitlist page",
              ].map((f) => (
                <li key={f} className="flex items-start gap-2.5 text-sm text-muted-foreground">
                  <Check className="h-3.5 w-3.5 text-primary shrink-0 mt-0.5" />
                  {f}
                </li>
              ))}
            </ul>
            <Button variant="outline" className="w-full rounded-lg" asChild>
              <Link to="/dashboard">Get started</Link>
            </Button>
          </div>

          {/* Pro */}
          <div className="p-8 md:p-10 bg-background flex flex-col">
            <div className="flex items-center gap-2 mb-4">
              <p className="text-xs text-foreground uppercase tracking-wider">Pro</p>
              <span className="text-[10px] text-primary border border-primary/20 rounded-full px-2 py-0.5 bg-primary/5">
                Popular
              </span>
            </div>
            <p className="text-4xl font-light text-foreground mb-1" style={{ fontFamily: "'Georgia', 'Times New Roman', serif" }}>
              10%
            </p>
            <p className="text-sm text-muted-foreground mb-8">Commission on paid signups</p>
            <ul className="space-y-3 mb-10 flex-1">
              {[
                "Everything in Starter",
                "$1 paid validation",
                "Conversion analytics",
                "Priority email delivery",
                "Custom branding",
              ].map((f) => (
                <li key={f} className="flex items-start gap-2.5 text-sm text-muted-foreground">
                  <Check className="h-3.5 w-3.5 text-primary shrink-0 mt-0.5" />
                  {f}
                </li>
              ))}
            </ul>
            <Button className="w-full rounded-lg" asChild>
              <Link to="/dashboard">Start free</Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default PricingSection;
