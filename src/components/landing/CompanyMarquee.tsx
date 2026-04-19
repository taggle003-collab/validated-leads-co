import statsPreview from "@/assets/stats-preview.png";
import {
  Atom,
  Triangle,
  Hexagon,
  Circle,
  Square,
  Zap,
  Sparkles,
  Leaf,
  Flame,
  Diamond,
  Globe,
  Layers,
} from "lucide-react";

const companies = [
  { name: "Acme", Icon: Triangle },
  { name: "Lumen", Icon: Sparkles },
  { name: "Northwind", Icon: Leaf },
  { name: "Globex", Icon: Globe },
  { name: "Initech", Icon: Square },
  { name: "Hooli", Icon: Circle },
  { name: "Stark", Icon: Zap },
  { name: "Wayne", Icon: Diamond },
  { name: "Umbrella", Icon: Hexagon },
  { name: "Soylent", Icon: Atom },
  { name: "Vandelay", Icon: Layers },
  { name: "Pied Piper", Icon: Flame },
];

const stats = [
  { value: "2,400+", label: "Founders validated" },
  { value: "180k+", label: "Waitlist signups" },
  { value: "$92k", label: "Pre-revenue collected" },
  { value: "94%", label: "Would recommend" },
];

const CompanyMarquee = () => {
  return (
    <section aria-label="Trusted by" className="relative py-12 sm:py-16 border-t border-border overflow-hidden">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 md:px-10">
        <p className="text-center text-xs tracking-[0.15em] uppercase text-muted-foreground mb-8">
          Trusted by teams building with
        </p>
        <div className="marquee-mask overflow-hidden">
          <div className="flex w-max animate-marquee gap-10 sm:gap-14">
            {[...companies, ...companies].map(({ name, Icon }, i) => (
              <div
                key={`${name}-${i}`}
                className="flex items-center gap-2.5 text-muted-foreground/80 hover:text-foreground transition-colors whitespace-nowrap group"
              >
                <Icon
                  className="h-4 w-4 sm:h-[18px] sm:w-[18px] text-muted-foreground/60 group-hover:text-primary transition-colors"
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
                <span className="text-sm sm:text-base font-medium tracking-tight">
                  {name}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-12 sm:mt-16 grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
          {stats.map((s) => (
            <div
              key={s.label}
              className="rounded-xl border border-border bg-card/40 backdrop-blur-sm p-5 sm:p-6 text-center hover:border-primary/40 transition-colors"
            >
              <div className="text-2xl sm:text-3xl md:text-4xl font-light text-foreground tracking-tight">
                {s.value}
              </div>
              <div className="text-xs sm:text-sm text-muted-foreground mt-1.5">{s.label}</div>
            </div>
          ))}
        </div>

        <div className="mt-12 sm:mt-16 relative rounded-2xl border border-border bg-card/40 backdrop-blur-sm overflow-hidden shadow-[0_30px_80px_-30px_hsl(160_84%_39%/0.25)]">
          <img
            src={statsPreview}
            alt="Validated dashboard preview showing founder metrics: 2,400+ founders validated, 180k+ waitlist signups, $92k pre-revenue collected, 94% would recommend"
            className="w-full h-auto block"
            loading="lazy"
          />
        </div>
      </div>
    </section>
  );
};

export default CompanyMarquee;
