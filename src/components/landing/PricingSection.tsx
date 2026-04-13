import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { Check } from "lucide-react";

const PricingSection = () => {
  return (
    <section className="py-24 relative">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_hsl(262_83%_58%_/_0.08),_transparent_50%)]" />
      <div className="container relative mx-auto px-4">
        <div className="text-center mb-16">
          <p className="text-primary text-sm font-semibold tracking-wider uppercase mb-3">Pricing</p>
          <h2 className="text-3xl sm:text-4xl font-bold mb-4">
            Simple, transparent <span className="gradient-text">pricing</span>
          </h2>
          <p className="text-muted-foreground max-w-xl mx-auto">
            Free to create. We only earn when you earn.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6 max-w-3xl mx-auto">
          {/* Free */}
          <div className="glass rounded-2xl p-8 flex flex-col">
            <h3 className="text-xl font-semibold mb-2">Free</h3>
            <p className="text-3xl font-bold mb-1">$0</p>
            <p className="text-muted-foreground text-sm mb-6">Forever free</p>
            <ul className="space-y-3 mb-8 flex-1">
              {["Unlimited free signups", "Basic analytics", "Email broadcasts", "Public waitlist page"].map((f) => (
                <li key={f} className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Check className="h-4 w-4 text-primary flex-shrink-0" />
                  {f}
                </li>
              ))}
            </ul>
            <Button variant="outline" size="lg" asChild>
              <Link to="/dashboard">Get Started</Link>
            </Button>
          </div>

          {/* Pro */}
          <div className="glass rounded-2xl p-8 flex flex-col border-primary/30 glow relative">
            <div className="absolute -top-3 left-6 bg-gradient-to-r from-primary to-accent text-primary-foreground text-xs font-semibold px-3 py-1 rounded-full">
              Recommended
            </div>
            <h3 className="text-xl font-semibold mb-2">Pro</h3>
            <p className="text-3xl font-bold mb-1">10% <span className="text-lg font-normal text-muted-foreground">commission</span></p>
            <p className="text-muted-foreground text-sm mb-6">On $1 paid signups only</p>
            <ul className="space-y-3 mb-8 flex-1">
              {["Everything in Free", "$1 paid validation", "Conversion analytics", "Priority email delivery", "Custom branding"].map((f) => (
                <li key={f} className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Check className="h-4 w-4 text-primary flex-shrink-0" />
                  {f}
                </li>
              ))}
            </ul>
            <Button variant="hero" size="lg" asChild>
              <Link to="/dashboard">Start Free</Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default PricingSection;
