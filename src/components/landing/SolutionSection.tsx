import { Card, CardContent } from "@/components/ui/card";
import { DollarSign, Shield, Zap, Globe, Mail, BarChart3 } from "lucide-react";
import { useInView } from "@/hooks/useInView";

const SolutionSection = () => {
  const { ref, isVisible } = useInView();

  return (
    <section id="features" className="py-16 sm:py-20 md:py-28 border-t border-border">
      <div ref={ref} className="mx-auto max-w-6xl px-4 sm:px-6 md:px-10">
        {/* Header */}
        <div
          className={`text-center mb-12 sm:mb-16 transition-all duration-700 ${
            isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-6"
          }`}
        >
          <p className="text-xs tracking-[0.15em] uppercase text-primary mb-4">Features</p>
          <h2
            className="text-2xl sm:text-3xl md:text-4xl font-light text-foreground leading-tight max-w-2xl mx-auto"
            style={{ fontFamily: "'Georgia', 'Times New Roman', serif" }}
          >
            Everything you need to <span className="italic text-primary">validate demand</span>
          </h2>
          <p className="mt-4 text-sm sm:text-base text-muted-foreground max-w-xl mx-auto">
            A focused toolkit built for founders who want real signal - not vanity signups.
          </p>
        </div>

        {/* Bento grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
          {/* Tile 1 - $1 Paywall (large stat) */}
          <Card
            className={`group relative overflow-hidden bg-card/60 border-border hover:border-primary/30 hover:-translate-y-1 transition-all duration-500 ${
              isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
            }`}
            style={{ transitionDelay: isVisible ? "100ms" : "0ms" }}
          >
            <CardContent className="p-6 sm:p-8 flex flex-col h-full min-h-[260px]">
              <div className="flex items-center gap-2 text-muted-foreground">
                <DollarSign className="h-4 w-4 text-primary" />
                <span className="text-xs uppercase tracking-wider">Paywall</span>
              </div>
              <div className="mt-6 flex items-baseline gap-1">
                <span
                  className="text-5xl sm:text-6xl font-light text-foreground"
                  style={{ fontFamily: "'Georgia', serif" }}
                >
                  $1
                </span>
                <span className="text-sm text-muted-foreground">/ signup</span>
              </div>
              <h3 className="mt-4 text-base font-medium text-foreground">Filter real buyers</h3>
              <p className="mt-1 text-sm text-muted-foreground leading-relaxed">
                One dollar separates curious browsers from committed customers.
              </p>
            </CardContent>
          </Card>

          {/* Tile 2 - Privacy */}
          <Card
            className={`group relative overflow-hidden bg-card/60 border-border hover:border-primary/30 hover:-translate-y-1 transition-all duration-500 ${
              isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
            }`}
            style={{ transitionDelay: isVisible ? "200ms" : "0ms" }}
          >
            <CardContent className="p-6 sm:p-8 flex flex-col h-full min-h-[260px]">
              <div className="flex items-center gap-2 text-muted-foreground">
                <Shield className="h-4 w-4 text-primary" />
                <span className="text-xs uppercase tracking-wider">Privacy</span>
              </div>
              <div className="mt-6 flex-1 flex items-center justify-center">
                <div className="relative w-full max-w-[200px] rounded-lg border border-border bg-background/60 p-3 sm:p-4 font-mono text-[10px] sm:text-xs">
                  <div className="flex items-center justify-between gap-2 text-muted-foreground">
                    <span>subscriber.email</span>
                    <Shield className="h-3 w-3 text-primary shrink-0" />
                  </div>
                  <div className="mt-2 space-y-1.5">
                    <div className="h-1.5 w-full rounded bg-border" />
                    <div className="h-1.5 w-3/4 rounded bg-border" />
                    <div className="h-1.5 w-1/2 rounded bg-border" />
                  </div>
                  <div className="mt-3 text-[10px] text-primary">Encrypted · Hidden</div>
                </div>
              </div>
              <h3 className="mt-4 text-base font-medium text-foreground">Privacy-first</h3>
              <p className="mt-1 text-sm text-muted-foreground leading-relaxed">
                Subscriber emails stay protected. You broadcast, we deliver.
              </p>
            </CardContent>
          </Card>

          {/* Tile 3 - 60s Setup */}
          <Card
            className={`group relative overflow-hidden bg-card/60 border-border hover:border-primary/30 hover:-translate-y-1 transition-all duration-500 ${
              isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
            }`}
            style={{ transitionDelay: isVisible ? "300ms" : "0ms" }}
          >
            <CardContent className="p-6 sm:p-8 flex flex-col h-full min-h-[260px]">
              <div className="flex items-center gap-2 text-muted-foreground">
                <Zap className="h-4 w-4 text-primary" />
                <span className="text-xs uppercase tracking-wider">Speed</span>
              </div>
              <div className="mt-6 flex-1 flex items-center">
                <div className="w-full">
                  <div className="flex items-center justify-between text-xs text-muted-foreground mb-2">
                    <span>Setup time</span>
                    <span className="text-foreground font-mono">00:58</span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-border overflow-hidden">
                    <div className="h-full w-[97%] bg-primary rounded-full" />
                  </div>
                  <div className="mt-4 grid grid-cols-3 gap-1 sm:gap-1.5">
                    {["Name", "Brand", "Live"].map((s, i) => (
                      <div
                        key={s}
                        className="rounded border border-border bg-background/60 px-1.5 sm:px-2 py-1.5 text-[9px] sm:text-[10px] text-center text-muted-foreground truncate"
                      >
                        <span className="text-primary mr-1">{i + 1}.</span>
                        {s}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              <h3 className="mt-4 text-base font-medium text-foreground">60-second setup</h3>
              <p className="mt-1 text-sm text-muted-foreground leading-relaxed">
                Launch a validated waitlist before your coffee gets cold.
              </p>
            </CardContent>
          </Card>

          {/* Tile 4 - Analytics (wide) */}
          <Card
            className={`group relative overflow-hidden bg-card/60 border-border hover:border-primary/30 hover:-translate-y-1 transition-all duration-500 ${
              isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
            }`}
            style={{ transitionDelay: isVisible ? "400ms" : "0ms" }}
          >
            <CardContent className="p-6 sm:p-8 flex flex-col h-full min-h-[260px]">
              <div className="flex items-center gap-2 text-muted-foreground">
                <BarChart3 className="h-4 w-4 text-primary" />
                <span className="text-xs uppercase tracking-wider">Analytics</span>
              </div>
              <div className="mt-6 flex-1 flex flex-col justify-end">
                {/* Mini stats row */}
                <div className="grid grid-cols-2 gap-2 sm:gap-3 mb-4">
                  <div>
                    <div className="text-[10px] uppercase tracking-wider text-muted-foreground">
                      Paid signups
                    </div>
                    <div
                      className="text-lg sm:text-xl font-light text-foreground"
                      style={{ fontFamily: "'Georgia', serif" }}
                    >
                      1,247
                    </div>
                  </div>
                  <div>
                    <div className="text-[10px] uppercase tracking-wider text-muted-foreground">
                      Conversion
                    </div>
                    <div
                      className="text-lg sm:text-xl font-light text-foreground"
                      style={{ fontFamily: "'Georgia', serif" }}
                    >
                      73%
                    </div>
                  </div>
                </div>
                {/* Bar chart */}
                <div className="flex items-end gap-1 sm:gap-1.5 h-14 sm:h-16 w-full">
                  {[35, 55, 42, 70, 58, 85, 95].map((h, i) => (
                    <div key={i} className="flex-1 min-w-0 flex flex-col items-center gap-1">
                      <div
                        className="w-full rounded-t bg-primary/80"
                        style={{ height: `${h}%` }}
                      />
                      <span className="text-[9px] text-muted-foreground">
                        {["M", "T", "W", "T", "F", "S", "S"][i]}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
              <h3 className="mt-4 text-base font-medium text-foreground">Real analytics</h3>
              <p className="mt-1 text-sm text-muted-foreground leading-relaxed">
                Track who actually pays - not vanity metrics. Daily signups, conversion, revenue.
              </p>
            </CardContent>
          </Card>

          {/* Tile 5 - Custom Domain */}
          <Card
            className={`group relative overflow-hidden bg-card/60 border-border hover:border-primary/30 hover:-translate-y-1 transition-all duration-500 ${
              isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
            }`}
            style={{ transitionDelay: isVisible ? "500ms" : "0ms" }}
          >
            <CardContent className="p-6 sm:p-8 flex flex-col h-full min-h-[260px]">
              <div className="flex items-center gap-2 text-muted-foreground">
                <Globe className="h-4 w-4 text-primary" />
                <span className="text-xs uppercase tracking-wider">Branding</span>
              </div>
              <div className="mt-6 flex-1 flex items-center">
                <div className="w-full rounded-lg border border-border bg-background/60 p-3">
                  <div className="flex items-center gap-2 text-[11px] sm:text-xs font-mono text-foreground min-w-0">
                    <div className="h-2 w-2 rounded-full bg-primary shrink-0" />
                    <span className="truncate">waitlist.yourbrand.com</span>
                  </div>
                  <div className="mt-3 grid grid-cols-4 gap-1">
                    <span className="h-1 rounded-full bg-primary" />
                    <span className="h-1 rounded-full bg-primary/70" />
                    <span className="h-1 rounded-full bg-primary/40" />
                    <span className="h-1 rounded-full bg-border" />
                  </div>
                  <div className="mt-2 text-[10px] text-primary">SSL · Verified</div>
                </div>
              </div>
              <h3 className="mt-4 text-base font-medium text-foreground">Custom branding</h3>
              <p className="mt-1 text-sm text-muted-foreground leading-relaxed">
                Connect your own domain in a few clicks. Your brand, our infrastructure.
              </p>
            </CardContent>
          </Card>

          {/* Tile 6 - Email Broadcasts */}
          <Card
            className={`group relative overflow-hidden bg-card/60 border-border hover:border-primary/30 hover:-translate-y-1 transition-all duration-500 ${
              isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"
            }`}
            style={{ transitionDelay: isVisible ? "600ms" : "0ms" }}
          >
            <CardContent className="p-6 sm:p-8 flex flex-col h-full min-h-[260px]">
              <div className="flex items-center gap-2 text-muted-foreground">
                <Mail className="h-4 w-4 text-primary" />
                <span className="text-xs uppercase tracking-wider">Broadcasts</span>
              </div>
              <div className="mt-6 flex-1 flex items-center">
                <div className="w-full space-y-2">
                  {[
                    { label: "Paid subscribers", count: "847", active: true },
                    { label: "Free subscribers", count: "400", active: false },
                  ].map((row) => (
                    <div
                      key={row.label}
                      className="flex items-center justify-between gap-2 rounded border border-border bg-background/60 px-3 py-2"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <div
                          className={`h-1.5 w-1.5 rounded-full shrink-0 ${
                            row.active ? "bg-primary" : "bg-muted-foreground/40"
                          }`}
                        />
                        <span className="text-xs text-foreground truncate">{row.label}</span>
                      </div>
                      <span className="text-xs font-mono text-muted-foreground shrink-0">{row.count}</span>
                    </div>
                  ))}
                  <button
                    type="button"
                    className="w-full rounded border border-primary/30 bg-primary/10 px-3 py-2 text-xs text-primary hover:bg-primary/15 transition-colors"
                  >
                    Send broadcast →
                  </button>
                </div>
              </div>
              <h3 className="mt-4 text-base font-medium text-foreground">Email broadcasts</h3>
              <p className="mt-1 text-sm text-muted-foreground leading-relaxed">
                Reach paid or free signups when you're ready to launch.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
};

export default SolutionSection;
