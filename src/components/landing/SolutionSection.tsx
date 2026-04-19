import { DollarSign, Shield, BarChart3, Zap, Globe, Mail } from "lucide-react";
import { useInView } from "@/hooks/useInView";
import featuresPreview from "@/assets/features-preview.jpg";

const features = [
  { icon: DollarSign, title: "$1 Paywall" },
  { icon: BarChart3, title: "Real Analytics" },
  { icon: Shield, title: "Privacy-First" },
  { icon: Zap, title: "60s Setup" },
  { icon: Globe, title: "Custom Branding" },
  { icon: Mail, title: "Email Broadcasts" },
];

const SolutionSection = () => {
  const { ref, isVisible } = useInView();

  return (
    <section className="py-16 sm:py-20 md:py-24 border-t border-border">
      <div ref={ref} className="max-w-6xl mx-auto px-4 sm:px-6 md:px-10">
        <div className={`text-center mb-10 sm:mb-16 transition-all duration-700 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'}`}>
          <p className="text-xs tracking-[0.15em] uppercase text-primary mb-4 sm:mb-6">Features</p>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-light text-foreground leading-tight mx-auto" style={{ fontFamily: "'Georgia', 'Times New Roman', serif" }}>
            Everything you need to <span className="italic text-primary glow-text">validate</span>
          </h2>
        </div>

        <div className={`relative rounded-2xl overflow-hidden border border-border bg-card/40 mb-8 sm:mb-10 transition-all duration-700 ${isVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}>
          <div className="absolute -inset-1 bg-gradient-to-br from-primary/10 to-transparent blur-2xl pointer-events-none" />
          <img
            src={featuresPreview}
            alt="Validated features visualized as a glowing emerald network of connected capabilities"
            loading="lazy"
            width={1920}
            height={1080}
            className="relative w-full h-auto"
          />
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-px bg-border rounded-xl overflow-hidden border border-border">
          {features.map((item, i) => (
            <div
              key={i}
              className={`p-5 sm:p-6 bg-background group transition-all duration-500 hover:bg-secondary/20 flex flex-col items-center text-center gap-2 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}
              style={{ transitionDelay: isVisible ? `${200 + i * 80}ms` : '0ms' }}
            >
              <item.icon className="h-5 w-5 text-primary transition-transform duration-300 group-hover:scale-110" />
              <h3 className="text-xs sm:text-sm font-medium text-foreground">{item.title}</h3>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default SolutionSection;
