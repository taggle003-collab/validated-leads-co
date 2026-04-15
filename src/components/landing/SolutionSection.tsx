import { DollarSign, Shield, BarChart3, Zap, Globe, Mail } from "lucide-react";
import { useInView } from "@/hooks/useInView";

const features = [
  { icon: DollarSign, title: "$1 Paywall", description: "Anyone willing to pay $1 is 10x more likely to convert." },
  { icon: BarChart3, title: "Real Analytics", description: "Track paid vs free signups and know your true conversion rate." },
  { icon: Shield, title: "Privacy-First", description: "Emails are never exposed. Broadcast through our secure system." },
  { icon: Zap, title: "Instant Setup", description: "Create a professional waitlist page in under 60 seconds." },
  { icon: Globe, title: "Custom Branding", description: "Your logo, your colors. Every touchpoint feels like your brand." },
  { icon: Mail, title: "Email Broadcasts", description: "Send targeted updates segmented by payment status." },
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

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-px bg-border rounded-xl overflow-hidden border border-border">
          {features.map((item, i) => (
            <div
              key={i}
              className={`p-6 sm:p-8 bg-background group transition-all duration-500 hover:bg-secondary/20 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}
              style={{ transitionDelay: isVisible ? `${200 + i * 100}ms` : '0ms' }}
            >
              <item.icon className="h-5 w-5 text-primary mb-4 sm:mb-5 transition-transform duration-300 group-hover:scale-110" />
              <h3 className="text-sm font-medium text-foreground mb-2">{item.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">{item.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default SolutionSection;
