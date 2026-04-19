import { DollarSign, Shield, BarChart3, Zap, Globe, Mail, TrendingUp, CheckCircle2 } from "lucide-react";
import { useInView } from "@/hooks/useInView";

const features = [
  { icon: DollarSign, title: "$1 Paywall", desc: "Filter real buyers from tire-kickers." },
  { icon: BarChart3, title: "Real Analytics", desc: "Track who actually pays, not vanity metrics." },
  { icon: Shield, title: "Privacy-First", desc: "Subscriber emails stay protected by default." },
  { icon: Zap, title: "60s Setup", desc: "Launch a validated waitlist in under a minute." },
  { icon: Globe, title: "Custom Branding", desc: "Connect your own domain in a few clicks." },
  { icon: Mail, title: "Email Broadcasts", desc: "Reach paid or free signups when you launch." },
];

const SolutionSection = () => {
  const { ref, isVisible } = useInView();

  return (
    <section id="features" className="relative py-16 sm:py-20 md:py-24 border-t border-border overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_hsl(160_84%_39%_/_0.04),_transparent_60%)] pointer-events-none" />
      <div ref={ref} className="relative max-w-6xl mx-auto px-4 sm:px-6 md:px-10">
        <div className={`text-center mb-10 sm:mb-14 transition-all duration-700 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'}`}>
          <p className="text-xs tracking-[0.15em] uppercase text-primary mb-4 sm:mb-6">Features</p>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-light text-foreground leading-tight mx-auto" style={{ fontFamily: "'Georgia', 'Times New Roman', serif" }}>
            Everything you need to <span className="italic text-primary glow-text">validate</span>
          </h2>
        </div>

        {/* Visual showcase: a fake mini dashboard built in pure CSS — sharp, fast, no image */}
        <div className={`relative mb-10 sm:mb-14 transition-all duration-700 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
          <div className="absolute -inset-8 sm:-inset-12 bg-[radial-gradient(ellipse_at_center,_hsl(160_84%_39%_/_0.18),_transparent_70%)] rounded-[3rem] blur-2xl pointer-events-none" />
          <div className="absolute -inset-4 bg-gradient-to-br from-primary/12 via-primary/6 to-transparent rounded-3xl blur-2xl pointer-events-none" />
          <div className="relative rounded-2xl border border-primary/20 bg-card/60 backdrop-blur p-4 sm:p-6 md:p-8 grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6 shadow-[0_0_60px_-20px_hsl(160_84%_39%_/_0.35)]">
            {/* Stat tile 1 */}
            <div className="rounded-xl border border-border bg-background/60 p-5">
              <div className="flex items-center justify-between mb-3">
                <span className="text-[11px] uppercase tracking-wider text-muted-foreground">Validated Signups</span>
                <TrendingUp className="h-3.5 w-3.5 text-primary" />
              </div>
              <div className="text-3xl font-light text-foreground" style={{ fontFamily: "'Georgia', serif" }}>1,247</div>
              <div className="text-xs text-primary mt-1">+18.2% this week</div>
              {/* mini sparkline */}
              <svg viewBox="0 0 100 28" className="mt-4 w-full h-7 overflow-visible">
                <defs>
                  <linearGradient id="sl" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="hsl(160 84% 39%)" stopOpacity="0.4" />
                    <stop offset="100%" stopColor="hsl(160 84% 39%)" stopOpacity="0" />
                  </linearGradient>
                </defs>
                <path d="M0,22 L15,18 L30,20 L45,12 L60,14 L75,6 L100,2 L100,28 L0,28 Z" fill="url(#sl)" />
                <path d="M0,22 L15,18 L30,20 L45,12 L60,14 L75,6 L100,2" fill="none" stroke="hsl(160 84% 39%)" strokeWidth="1.5" />
              </svg>
            </div>

            {/* Conversion ring */}
            <div className="rounded-xl border border-border bg-background/60 p-5 flex flex-col items-center justify-center">
              <span className="text-[11px] uppercase tracking-wider text-muted-foreground mb-2 self-start">Conversion</span>
              <div className="relative w-24 h-24">
                <svg viewBox="0 0 36 36" className="w-full h-full -rotate-90">
                  <circle cx="18" cy="18" r="15.9" fill="none" stroke="hsl(0 0% 12%)" strokeWidth="3" />
                  <circle cx="18" cy="18" r="15.9" fill="none" stroke="hsl(160 84% 39%)" strokeWidth="3" strokeDasharray="73 100" strokeLinecap="round" />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-2xl font-light text-foreground" style={{ fontFamily: "'Georgia', serif" }}>73%</span>
                  <span className="text-[10px] text-muted-foreground">paid</span>
                </div>
              </div>
            </div>

            {/* Custom domain */}
            <div className="rounded-xl border border-border bg-background/60 p-5 flex flex-col">
              <span className="text-[11px] uppercase tracking-wider text-muted-foreground mb-3">Custom Domain</span>
              <div className="flex items-center gap-2 text-sm text-foreground font-mono">
                <Globe className="h-4 w-4 text-primary shrink-0" />
                <span className="truncate">waitlist.yourbrand.com</span>
              </div>
              <div className="flex items-center gap-1.5 mt-3 text-xs text-primary">
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>Verified · SSL active</span>
              </div>
              <div className="mt-auto pt-4 flex gap-1.5">
                <span className="h-1.5 flex-1 rounded-full bg-primary/80" />
                <span className="h-1.5 flex-1 rounded-full bg-primary/60" />
                <span className="h-1.5 flex-1 rounded-full bg-primary/40" />
                <span className="h-1.5 flex-1 rounded-full bg-border" />
              </div>
            </div>
          </div>
        </div>

        {/* Feature grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-px bg-border rounded-xl overflow-hidden border border-border">
          {features.map((item, i) => (
            <div
              key={i}
              className={`p-5 sm:p-6 bg-background group transition-all duration-500 hover:bg-secondary/20 flex flex-col items-center text-center gap-2 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}
              style={{ transitionDelay: isVisible ? `${200 + i * 60}ms` : '0ms' }}
            >
              <item.icon className="h-5 w-5 text-primary transition-transform duration-300 group-hover:scale-110" />
              <h3 className="text-xs sm:text-sm font-medium text-foreground">{item.title}</h3>
              <p className="text-[11px] sm:text-xs text-muted-foreground leading-snug">{item.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default SolutionSection;
