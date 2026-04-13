import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { Check } from "lucide-react";

const PricingSection = () => {
  return (
    <section id="pricing" className="py-24">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <p className="text-muted-foreground text-xs font-medium tracking-widest uppercase mb-4">Pricing</p>
          <h2 className="text-3xl sm:text-4xl font-bold mb-4 text-foreground">
            Simple, transparent pricing
          </h2>
          <p className="text-muted-foreground max-w-md mx-auto text-sm">
            Free to create. We only earn when you earn.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-px max-w-2xl mx-auto bg-border rounded-2xl overflow-hidden">
          <div className="bg-background p-8 flex flex-col">
            <h3 className="text-sm font-semibold mb-2 text-foreground">Free</h3>
            <p className="text-3xl font-bold mb-1 text-foreground">$0</p>
            <p className="text-muted-foreground text-xs mb-6">Forever free</p>
            <ul className="space-y-3 mb-8 flex-1">
              {["Unlimited free signups", "Basic analytics", "Email broadcasts", "Public waitlist page"].map((f) => (
                <li key={f} className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Check className="h-3.5 w-3.5 text-muted-foreground flex-shrink-0" />
                  {f}
                </li>
              ))}
            </ul>
            <Button variant="outline" size="lg" asChild>
              <Link to="/dashboard">Get Started</Link>
            </Button>
          </div>

          <div className="bg-card p-8 flex flex-col">
            <div className="flex items-center gap-2 mb-2">
              <h3 className="text-sm font-semibold text-foreground">Pro</h3>
              <span className="text-[10px] font-medium text-muted-foreground border border-border rounded-full px-2 py-0.5">Recommended</span>
            </div>
            <p className="text-3xl font-bold mb-1 text-foreground">10% <span className="text-sm font-normal text-muted-foreground">commission</span></p>
            <p className="text-muted-foreground text-xs mb-6">On $1 paid signups only</p>
            <ul className="space-y-3 mb-8 flex-1">
              {["Everything in Free", "$1 paid validation", "Conversion analytics", "Priority email delivery", "Custom branding"].map((f) => (
                <li key={f} className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Check className="h-3.5 w-3.5 text-foreground flex-shrink-0" />
                  {f}
                </li>
              ))}
            </ul>
            <Button size="lg" asChild>
              <Link to="/dashboard">Start Free</Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default PricingSection;
