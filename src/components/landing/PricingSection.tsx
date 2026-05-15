import { Button } from "@/components/ui/button";
import { Link, useNavigate } from "react-router-dom";
import { Check, Crown, Zap, Infinity as InfinityIcon } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { useInView } from "@/hooks/useInView";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { auth } from "@/lib/firebase";
import { useUserPlan } from "@/hooks/useUserPlan";

type PlanId = "free" | "pro" | "lifetime";

const PLANS: Array<{
  id: PlanId;
  name: string;
  price: string;
  cadence: string;
  blurb: string;
  features: string[];
  cta: string;
  highlight?: boolean;
  badge?: string;
  icon: typeof Zap;
}> = [
  {
    id: "free",
    name: "Free",
    price: "$0",
    cadence: "forever",
    blurb: "Try it out — capped at 1 waitlist",
    icon: Zap,
    features: [
      "1 waitlist project (hard cap)",
      "Free + $1 paid signup options",
      "Basic analytics dashboard",
      "Email broadcasts to users",
      "Public waitlist page",
    ],
    cta: "Get started free",
  },
  {
    id: "pro",
    name: "Pro",
    price: "$19",
    cadence: "per month",
    blurb: "For serious builders shipping multiple ideas",
    icon: Crown,
    highlight: true,
    badge: "MOST POPULAR",
    features: [
      "Up to 100 waitlist projects",
      "Free + $1 paid signup options",
      "Full analytics & insights",
      "Email broadcasts & automations",
      "Custom branding & domains",
      "Priority support",
    ],
    cta: "Upgrade to Pro",
  },
  {
    id: "lifetime",
    name: "Lifetime",
    price: "$49",
    cadence: "one-time",
    blurb: "Pay once. Unlimited waitlists. Forever.",
    icon: InfinityIcon,
    features: [
      "Unlimited waitlist projects",
      "Everything in Pro",
      "All future features included",
      "Lifetime priority support",
      "No recurring fees, ever",
    ],
    cta: "Get Lifetime",
  },
];

const PricingSection = () => {
  const { ref, isVisible } = useInView();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loadingPlan, setLoadingPlan] = useState<PlanId | null>(null);
  const { data: userPlan } = useUserPlan();
  const currentPlan: PlanId = (userPlan?.plan as PlanId) || "free";

  const handleSelectPlan = async (plan: PlanId) => {
    if (plan === "free") {
      navigate(user ? "/dashboard" : "/signup");
      return;
    }
    if (!user) {
      navigate(`/signup?redirect=/pricing&plan=${plan}`);
      return;
    }
    setLoadingPlan(plan);
    try {
      const idToken = await auth.currentUser!.getIdToken();
      const { data, error } = await supabase.functions.invoke("create-plan-checkout", {
        body: { plan },
        headers: { "x-firebase-token": idToken },
      });
      if (error) throw error;
      if (!data?.payment_link) throw new Error("No checkout URL returned");
      window.location.href = data.payment_link;
    } catch (err: any) {
      toast.error(err?.message || "Could not start checkout");
      setLoadingPlan(null);
    }
  };

  return (
    <section id="pricing" className="py-16 sm:py-20 md:py-24 border-t border-border">
      <div ref={ref} className="max-w-6xl mx-auto px-4 sm:px-6 md:px-10">
        <div className={`text-center mb-10 sm:mb-16 transition-all duration-700 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'}`}>
          <p className="text-xs tracking-[0.15em] uppercase text-primary mb-4 sm:mb-6">Pricing</p>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-light text-foreground leading-tight mx-auto" style={{ fontFamily: "'Georgia', 'Times New Roman', serif" }}>
            Simple, <span className="italic text-primary glow-text">transparent</span> pricing
          </h2>
          <p className="text-muted-foreground mt-3 sm:mt-4 max-w-lg mx-auto text-sm">
            Start free with 1 waitlist. Upgrade once for more — no recurring fees.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 max-w-5xl mx-auto">
          {PLANS.map((p, i) => {
            const Icon = p.icon;
            const isLoading = loadingPlan === p.id;
            return (
              <div
                key={p.id}
                className={`relative p-6 sm:p-8 bg-background rounded-xl border flex flex-col transition-all duration-500 ${
                  p.highlight ? "border-primary/60 shadow-[0_0_40px_-12px_hsl(var(--primary)/0.4)]" : "border-border"
                } ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}
                style={{ transitionDelay: isVisible ? `${150 + i * 120}ms` : '0ms' }}
              >
                {p.badge && (
                  <div className="absolute -top-2.5 left-1/2 -translate-x-1/2 bg-primary text-primary-foreground text-[10px] font-bold tracking-wider px-3 py-1 rounded-full">
                    {p.badge}
                  </div>
                )}
                {currentPlan === p.id && user && (
                  <div className="absolute -top-2.5 right-4 bg-foreground text-background text-[10px] font-bold tracking-wider px-3 py-1 rounded-full">
                    YOUR PLAN
                  </div>
                )}
                <div className="flex items-center gap-2 mb-4">
                  <Icon className={`h-4 w-4 ${p.highlight ? "text-primary" : "text-muted-foreground"}`} />
                  <p className="text-xs uppercase tracking-wider text-muted-foreground">{p.name}</p>
                </div>
                <div className="flex items-baseline gap-2 mb-1">
                  <p className="text-3xl sm:text-4xl font-light text-foreground" style={{ fontFamily: "'Georgia', 'Times New Roman', serif" }}>{p.price}</p>
                  <span className="text-xs text-muted-foreground">{p.cadence}</span>
                </div>
                <p className="text-sm text-muted-foreground mb-6">{p.blurb}</p>
                <ul className="space-y-2.5 mb-8 flex-1">
                  {p.features.map((f) => (
                    <li key={f} className="flex items-start gap-2.5 text-sm text-muted-foreground">
                      <Check className={`h-3.5 w-3.5 shrink-0 mt-0.5 ${p.highlight ? "text-primary" : "text-muted-foreground"}`} />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
                {p.id === "free" ? (
                  currentPlan === "free" && user ? (
                    <Button variant="outline" className="w-full rounded-lg" disabled>
                      Current plan
                    </Button>
                  ) : (
                    <Button variant="outline" className="w-full rounded-lg" asChild>
                      <Link to={user ? "/dashboard" : "/signup"}>{p.cta}</Link>
                    </Button>
                  )
                ) : (
                  (() => {
                    const isCurrent = currentPlan === p.id;
                    // Lifetime users shouldn't be able to "downgrade" to Pro
                    const isLowerThanCurrent = currentPlan === "lifetime" && p.id === "pro";
                    const disabled = isLoading || isCurrent || isLowerThanCurrent;
                    const label = isCurrent
                      ? "Current plan"
                      : isLowerThanCurrent
                      ? "Included in Lifetime"
                      : isLoading
                      ? "Setting up…"
                      : p.cta;
                    return (
                      <Button
                        className="w-full rounded-lg"
                        variant={p.highlight && !isCurrent ? "default" : "outline"}
                        disabled={disabled}
                        onClick={() => !disabled && handleSelectPlan(p.id)}
                      >
                        {label}
                      </Button>
                    );
                  })()
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default PricingSection;
