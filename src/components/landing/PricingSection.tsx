import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { Check } from "lucide-react";

const PricingSection = () => {
  return (
    <section id="pricing" className="py-20 border-t border-border">
      <div className="max-w-3xl mx-auto px-6">
        <p className="text-xs tracking-[0.2em] uppercase text-muted-foreground mb-3 text-center">
          Pricing
        </p>
        <h2 className="text-2xl sm:text-3xl font-bold text-center text-foreground mb-4">
          Simple, transparent pricing
        </h2>
        <p className="text-sm text-muted-foreground text-center max-w-md mx-auto mb-14">
          Free to create. We only earn when you earn.
        </p>

        <div className="grid md:grid-cols-2 gap-6">
          <div className="p-8 rounded-lg border border-border bg-background flex flex-col">
            <h3 className="text-sm font-semibold text-foreground mb-1">Free</h3>
            <p className="text-3xl font-bold text-foreground">$0</p>
            <p className="text-xs text-muted-foreground mt-1 mb-6">Forever free</p>
            <ul className="space-y-3 mb-8 flex-1">
              {["Unlimited free signups", "Basic analytics", "Email broadcasts", "Public waitlist page"].map((f) => (
                <li key={f} className="flex items-center gap-2.5 text-sm text-muted-foreground">
                  <Check className="h-3.5 w-3.5 shrink-0" />
                  {f}
                </li>
              ))}
            </ul>
            <Button variant="outline" size="lg" className="w-full" asChild>
              <Link to="/dashboard">Get Started</Link>
            </Button>
          </div>

          <div className="p-8 rounded-lg border border-border bg-card flex flex-col">
            <div className="flex items-center gap-2 mb-1">
              <h3 className="text-sm font-semibold text-foreground">Pro</h3>
              <span className="text-[10px] text-muted-foreground border border-border rounded-full px-2 py-0.5">
                Recommended
              </span>
            </div>
            <p className="text-3xl font-bold text-foreground">
              10% <span className="text-sm font-normal text-muted-foreground">commission</span>
            </p>
            <p className="text-xs text-muted-foreground mt-1 mb-6">On $1 paid signups only</p>
            <ul className="space-y-3 mb-8 flex-1">
              {["Everything in Free", "$1 paid validation", "Conversion analytics", "Priority email delivery", "Custom branding"].map((f) => (
                <li key={f} className="flex items-center gap-2.5 text-sm text-muted-foreground">
                  <Check className="h-3.5 w-3.5 text-foreground shrink-0" />
                  {f}
                </li>
              ))}
            </ul>
            <Button size="lg" className="w-full" asChild>
              <Link to="/dashboard">Start Free</Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default PricingSection;
