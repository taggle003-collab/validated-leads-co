import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, Crown, Users, TrendingUp, Mail, BarChart3, Star, Zap } from "lucide-react";
import { useInView } from "@/hooks/useInView";

const ProductPreviewSection = () => {
  const { ref: waitlistRef, inView: waitlistIn } = useInView<HTMLDivElement>({ threshold: 0.2 });
  const { ref: dashRef, inView: dashIn } = useInView<HTMLDivElement>({ threshold: 0.2 });

  return (
    <section className="relative py-20 sm:py-28 overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_hsl(160_84%_39%_/_0.08),_transparent_60%)]" />

      <div className="container relative z-10 mx-auto px-4 sm:px-6">
        <div className="max-w-2xl mx-auto text-center mb-14">
          <Badge variant="outline" className="mb-4 border-primary/30 text-primary bg-primary/5">
            See it in action
          </Badge>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight mb-4">
            A waitlist that <span className="gradient-text">actually validates</span>
          </h2>
          <p className="text-base sm:text-lg text-muted-foreground">
            Beautiful pages your customers love, plus a powerful dashboard so you know exactly who's serious.
          </p>
        </div>

        {/* Waitlist preview mockup */}
        <div
          ref={waitlistRef}
          className={`max-w-5xl mx-auto mb-20 transition-all duration-700 ${
            waitlistIn ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
          }`}
        >
          <div className="grid lg:grid-cols-2 gap-8 lg:gap-12 items-center">
            <div className="order-2 lg:order-1">
              <div className="inline-flex items-center gap-2 text-xs font-medium text-primary mb-3">
                <Zap className="h-3.5 w-3.5" /> WHAT YOUR USERS SEE
              </div>
              <h3 className="text-2xl sm:text-3xl font-bold mb-4">A premium signup experience</h3>
              <p className="text-muted-foreground mb-6">
                Each waitlist comes with a polished, mobile-first page that explains your product, lists features, and lets visitors choose between $1 priority access or free.
              </p>
              <ul className="space-y-3">
                {[
                  "Two-tier signup: paid early access vs free",
                  "Live signup count to boost social proof",
                  "Custom features, timeline & launch dates",
                  "Mobile-perfect, fast & SEO-ready",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2.5 text-sm">
                    <CheckCircle2 className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="order-1 lg:order-2 relative">
              <div className="absolute -inset-4 bg-gradient-to-br from-primary/20 to-accent/10 rounded-3xl blur-2xl opacity-60" />
              <Card className="relative rounded-2xl border-border bg-card/90 backdrop-blur-xl p-5 sm:p-6 shadow-2xl glow-sm">
                <div className="text-center mb-5">
                  <Badge variant="outline" className="mb-2 text-[10px] border-primary/30 text-primary">SaaS</Badge>
                  <h4 className="text-lg sm:text-xl font-bold">FlowAI</h4>
                  <p className="text-xs text-muted-foreground">AI workflows for busy teams</p>
                  <div className="flex items-center justify-center gap-3 mt-2 text-[11px] text-muted-foreground">
                    <span className="flex items-center gap-1"><Users className="h-3 w-3" /> 1,284</span>
                    <span className="flex items-center gap-1 text-yellow-400"><Crown className="h-3 w-3" /> 312 priority</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5 mb-4">
                  <div className="rounded-xl border border-yellow-400/40 bg-yellow-400/5 p-3 ring-1 ring-yellow-400/20">
                    <div className="flex items-center gap-1.5 mb-1.5">
                      <Crown className="h-3.5 w-3.5 text-yellow-400" />
                      <span className="text-[11px] font-semibold">Early Access</span>
                    </div>
                    <p className="text-yellow-400 text-base font-bold mb-1.5">$1</p>
                    <div className="flex items-center gap-1 text-[10px] text-muted-foreground"><Star className="h-2.5 w-2.5 text-yellow-400" /> Skip the line</div>
                  </div>
                  <div className="rounded-xl border border-border bg-secondary/40 p-3">
                    <div className="flex items-center gap-1.5 mb-1.5">
                      <Zap className="h-3.5 w-3.5 text-muted-foreground" />
                      <span className="text-[11px] font-semibold">Free</span>
                    </div>
                    <p className="text-muted-foreground text-base font-bold mb-1.5">$0</p>
                    <div className="flex items-center gap-1 text-[10px] text-muted-foreground"><CheckCircle2 className="h-2.5 w-2.5" /> Launch day</div>
                  </div>
                </div>

                <div className="h-9 rounded-lg bg-gradient-to-r from-primary to-accent flex items-center justify-center text-[11px] font-semibold text-primary-foreground">
                  Pay $1 & Get Early Access
                </div>
                <p className="text-center text-[10px] text-muted-foreground mt-2">Secure payment · One-time charge</p>
              </Card>
            </div>
          </div>
        </div>

        {/* Dashboard preview mockup */}
        <div
          ref={dashRef}
          className={`max-w-5xl mx-auto transition-all duration-700 ${
            dashIn ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
          }`}
        >
          <div className="grid lg:grid-cols-2 gap-8 lg:gap-12 items-center">
            <div className="relative">
              <div className="absolute -inset-4 bg-gradient-to-br from-accent/20 to-primary/10 rounded-3xl blur-2xl opacity-60" />
              <Card className="relative rounded-2xl border-border bg-card/90 backdrop-blur-xl p-5 sm:p-6 shadow-2xl">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h4 className="font-bold text-sm">Dashboard</h4>
                    <p className="text-[11px] text-muted-foreground">FlowAI overview</p>
                  </div>
                  <Badge variant="secondary" className="text-[10px] bg-primary/10 text-primary">Live</Badge>
                </div>

                <div className="grid grid-cols-3 gap-2 mb-4">
                  {[
                    { label: "Signups", value: "1,284", icon: Users },
                    { label: "Paid", value: "312", icon: Crown },
                    { label: "Revenue", value: "$280", icon: TrendingUp },
                  ].map((s) => (
                    <div key={s.label} className="rounded-lg border border-border bg-secondary/40 p-2.5">
                      <s.icon className="h-3 w-3 text-primary mb-1" />
                      <p className="text-base font-bold leading-none">{s.value}</p>
                      <p className="text-[10px] text-muted-foreground mt-0.5">{s.label}</p>
                    </div>
                  ))}
                </div>

                <div className="rounded-lg border border-border bg-secondary/30 p-3">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[11px] font-medium">Conversion</span>
                    <span className="text-[11px] text-primary font-bold">24.3%</span>
                  </div>
                  <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                    <div className="h-full w-[24%] bg-gradient-to-r from-primary to-accent rounded-full" />
                  </div>
                  <div className="flex items-end gap-1 h-12 mt-3">
                    {[40, 65, 30, 80, 55, 90, 70].map((h, i) => (
                      <div
                        key={i}
                        className="flex-1 bg-gradient-to-t from-primary/40 to-primary rounded-sm"
                        style={{ height: `${h}%` }}
                      />
                    ))}
                  </div>
                </div>
              </Card>
            </div>

            <div>
              <div className="inline-flex items-center gap-2 text-xs font-medium text-primary mb-3">
                <BarChart3 className="h-3.5 w-3.5" /> WHAT YOU GET
              </div>
              <h3 className="text-2xl sm:text-3xl font-bold mb-4">Real signals, not vanity metrics</h3>
              <p className="text-muted-foreground mb-6">
                Track who's actually willing to pay, broadcast launch updates, and measure real conversion — all in one clean dashboard.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  { icon: BarChart3, title: "Live analytics", desc: "Conversion & revenue per project" },
                  { icon: Mail, title: "Email broadcasts", desc: "Reach paid or free tiers" },
                  { icon: Users, title: "Signup feed", desc: "See every new user in realtime" },
                  { icon: Crown, title: "Paid tier filter", desc: "Find your best customers" },
                ].map((f) => (
                  <div key={f.title} className="rounded-xl border border-border bg-secondary/30 p-3">
                    <f.icon className="h-4 w-4 text-primary mb-1.5" />
                    <p className="text-sm font-semibold">{f.title}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{f.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ProductPreviewSection;
