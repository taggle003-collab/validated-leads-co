import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { Check, ArrowRight } from "lucide-react";

const PricingSection = () => {
  return (
    <section id="pricing" className="py-24 border-t border-border">
      <div className="max-w-5xl mx-auto px-6">
        <div className="max-w-2xl mx-auto text-center mb-16">
          <p className="text-xs font-medium tracking-[0.2em] uppercase text-primary mb-4">
            Pricing
          </p>
          <h2 className="text-3xl sm:text-4xl font-bold text-foreground mb-4 leading-tight">
            Simple, transparent pricing
          </h2>
          <p className="text-muted-foreground leading-relaxed">
            Start free. Only pay when you earn.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-6 max-w-3xl mx-auto">
          {/* Free */}
          <div className="p-8 rounded-2xl border border-border bg-card flex flex-col">
            <p className="text-sm font-medium text-muted-foreground mb-2">Starter</p>
            <p className="text-4xl font-bold text-foreground mb-1">$0</p>
            <p className="text-sm text-muted-foreground mb-8">Free forever</p>
            <ul className="space-y-3.5 mb-10 flex-1">
              {[
                "Unlimited free signups",
                "Basic analytics dashboard",
                "Email broadcasts",
                "Public waitlist page",
              ].map((f) => (
                <li key={f} className="flex items-start gap-3 text-sm text-muted-foreground">
                  <Check className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                  {f}
                </li>
              ))}
            </ul>
            <Button variant="outline" size="lg" className="w-full" asChild>
              <Link to="/dashboard">Get started</Link>
            </Button>
          </div>

          {/* Pro */}
          <div className="relative p-8 rounded-2xl border border-primary/30 bg-card flex flex-col overflow-hidden">
            <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-primary to-transparent" />
            <div className="flex items-center gap-2 mb-2">
              <p className="text-sm font-medium text-foreground">Pro</p>
              <span className="text-[10px] font-medium text-primary border border-primary/30 rounded-full px-2.5 py-0.5 bg-primary/5">
                Popular
              </span>
            </div>
            <p className="text-4xl font-bold text-foreground mb-1">
              10% <span className="text-lg font-normal text-muted-foreground">commission</span>
            </p>
            <p className="text-sm text-muted-foreground mb-8">On paid signups only</p>
            <ul className="space-y-3.5 mb-10 flex-1">
              {[
                "Everything in Starter",
                "$1 paid waitlist validation",
                "Conversion analytics",
                "Priority email delivery",
                "Custom branding & domain",
              ].map((f) => (
                <li key={f} className="flex items-start gap-3 text-sm text-muted-foreground">
                  <Check className="h-4 w-4 text-primary shrink-0 mt-0.5" />
                  {f}
                </li>
              ))}
            </ul>
            <Button size="lg" className="w-full" asChild>
              <Link to="/dashboard">
                Start free trial
                <ArrowRight className="ml-2 size-4" />
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default PricingSection;
