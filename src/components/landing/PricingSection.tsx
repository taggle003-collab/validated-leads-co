import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { Check, Crown, Zap, ArrowRight } from "lucide-react";
import { useInView } from "@/hooks/useInView";

const PricingSection = () => {
  const { ref, isVisible } = useInView();
  const { ref: ref2, isVisible: isVisible2 } = useInView();

  return (
    <section id="pricing" className="py-16 sm:py-20 md:py-24 border-t border-border">
      <div ref={ref} className="max-w-6xl mx-auto px-4 sm:px-6 md:px-10">
        <div className={`text-center mb-10 sm:mb-16 transition-all duration-700 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'}`}>
          <p className="text-xs tracking-[0.15em] uppercase text-primary mb-4 sm:mb-6">Pricing</p>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-light text-foreground leading-tight mx-auto" style={{ fontFamily: "'Georgia', 'Times New Roman', serif" }}>
            Simple, <span className="italic text-primary glow-text">transparent</span> pricing
          </h2>
          <p className="text-muted-foreground mt-3 sm:mt-4 max-w-lg mx-auto text-sm">
            No monthly fees. We only earn when you earn. Create unlimited waitlist projects for free.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-px bg-border rounded-xl overflow-hidden border border-border max-w-3xl mx-auto">
          {/* Free tier */}
          <div className={`p-6 sm:p-8 md:p-10 bg-background flex flex-col transition-all duration-500 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`} style={{ transitionDelay: isVisible ? '200ms' : '0ms' }}>
            <div className="flex items-center gap-2 mb-4">
              <Zap className="h-4 w-4 text-muted-foreground" />
              <p className="text-xs text-muted-foreground uppercase tracking-wider">Starter</p>
            </div>
            <p className="text-3xl sm:text-4xl font-light text-foreground mb-1" style={{ fontFamily: "'Georgia', 'Times New Roman', serif" }}>$0</p>
            <p className="text-sm text-muted-foreground mb-6 sm:mb-8">Free forever, no credit card</p>
            <ul className="space-y-3 mb-8 sm:mb-10 flex-1">
              {["Unlimited waitlist projects", "Free + paid signup options", "Basic analytics dashboard", "Email broadcasts to users", "Public waitlist page", "Copy-paste signup link"].map((f) => (
                <li key={f} className="flex items-start gap-2.5 text-sm text-muted-foreground">
                  <Check className="h-3.5 w-3.5 text-primary shrink-0 mt-0.5" />
                  {f}
                </li>
              ))}
            </ul>
            <Button variant="outline" className="w-full rounded-lg" asChild>
              <Link to="/dashboard">Get started free</Link>
            </Button>
          </div>

          {/* Revenue model */}
          <div className={`p-6 sm:p-8 md:p-10 bg-background flex flex-col relative transition-all duration-500 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`} style={{ transitionDelay: isVisible ? '350ms' : '0ms' }}>
            <div className="absolute top-0 right-0 bg-gradient-to-l from-yellow-400 to-amber-500 text-background text-[10px] font-bold px-3 py-1 rounded-bl-lg">
              EARN MONEY
            </div>
            <div className="flex items-center gap-2 mb-4">
              <Crown className="h-4 w-4 text-yellow-400" />
              <p className="text-xs text-foreground uppercase tracking-wider font-medium">With Paid Waitlists</p>
            </div>
            <p className="text-3xl sm:text-4xl font-light text-foreground mb-1" style={{ fontFamily: "'Georgia', 'Times New Roman', serif" }}>$0.90</p>
            <p className="text-sm text-muted-foreground mb-6 sm:mb-8">You earn per $1 paid signup</p>
            <ul className="space-y-3 mb-6 flex-1">
              {["Users pay $1 for early access", "You get 90% ($0.90 per signup)", "We take only 10% ($0.10)", "Validates real demand with money", "Paid users get priority + badge", "Conversion analytics & insights"].map((f) => (
                <li key={f} className="flex items-start gap-2.5 text-sm text-muted-foreground">
                  <Check className="h-3.5 w-3.5 text-yellow-400 shrink-0 mt-0.5" />
                  {f}
                </li>
              ))}
            </ul>
            <div className="rounded-lg bg-secondary/80 border border-border p-3 mb-4">
              <p className="text-xs text-muted-foreground">Example: 500 paid signups = <strong className="text-yellow-400">$450 for you</strong></p>
            </div>
            <Button className="w-full rounded-lg" asChild>
              <Link to="/dashboard/projects/new">
                Create paid waitlist <ArrowRight className="h-4 w-4 ml-1" />
              </Link>
            </Button>
          </div>
        </div>

        {/* How the $1 payment works */}
        <div ref={ref2} className="max-w-3xl mx-auto mt-10 sm:mt-12">
          <p className={`text-center text-xs text-muted-foreground uppercase tracking-wider mb-6 transition-all duration-700 ${isVisible2 ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>How it works for your users</p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {[
              { step: "1", title: "They visit your waitlist", desc: "Share your unique link. Users see your product description and two options." },
              { step: "2", title: "Free or $1 early access", desc: "Free = access on launch day. $1 = priority access before everyone else + founding badge." },
              { step: "3", title: "You validate & earn", desc: "If people pay $1, they really want it. You earn $0.90 per signup, we take $0.10." },
            ].map((s, i) => (
              <div
                key={s.step}
                className={`text-center transition-all duration-500 ${isVisible2 ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'}`}
                style={{ transitionDelay: isVisible2 ? `${150 + i * 120}ms` : '0ms' }}
              >
                <div className="h-8 w-8 rounded-full bg-primary/10 text-primary text-sm font-bold flex items-center justify-center mx-auto mb-3">{s.step}</div>
                <p className="text-sm font-medium mb-1">{s.title}</p>
                <p className="text-xs text-muted-foreground">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default PricingSection;
