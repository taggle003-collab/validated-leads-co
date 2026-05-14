import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useInView } from "@/hooks/useInView";

const Footer = () => {
  const { ref, isVisible } = useInView();

  return (
    <footer className="border-t border-border">
      {/* CTA band */}
      <div ref={ref} className="py-14 sm:py-20 border-b border-border">
        <div className={`max-w-6xl mx-auto px-4 sm:px-6 md:px-10 text-center transition-all duration-700 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'}`}>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-light text-foreground mb-4 sm:mb-6" style={{ fontFamily: "'Georgia', 'Times New Roman', serif" }}>
            Ready to <span className="italic text-primary glow-text">validate</span>?
          </h2>
          <p className="text-muted-foreground mb-6 sm:mb-8 max-w-md mx-auto text-sm sm:text-base">
            Stop guessing. Start measuring real demand from day one.
          </p>
          <Button size="lg" className="rounded-lg" asChild>
            <Link to="/dashboard">
              Get Started
              <ArrowRight className="ml-2 size-4" />
            </Link>
          </Button>
        </div>
      </div>

      {/* Bottom */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 md:px-10 py-6 sm:py-8">
        <div className="flex flex-col sm:flex-row items-center sm:items-center justify-between gap-4 sm:gap-6">
          <div className="flex flex-col sm:flex-row items-center gap-4 sm:gap-6">
            <div className="flex items-center gap-2">
              <img src="/favicon.png" alt="UserOath logo" className="h-5 w-5" />
              <span className="text-foreground font-semibold text-sm">UserOath</span>
            </div>
            <div className="flex flex-wrap justify-center gap-4 sm:gap-6 text-[13px] text-muted-foreground">
              <Link to="/" className="hover:text-foreground transition-colors">Home</Link>
              <a href="#features" className="hover:text-foreground transition-colors">Features</a>
              <a href="#pricing" className="hover:text-foreground transition-colors">Pricing</a>
              <Link to="/dashboard" className="hover:text-foreground transition-colors">Dashboard</Link>
              <Link to="/blog" className="hover:text-foreground transition-colors">Blog</Link>
              <Link to="/terms" className="hover:text-foreground transition-colors">Terms</Link>
              <Link to="/privacy" className="hover:text-foreground transition-colors">Privacy</Link>
              <Link to="/unsubscribe" className="hover:text-foreground transition-colors">Unsubscribe</Link>
              <a href="https://buildfrompain.xyz" target="_blank" rel="noopener noreferrer" className="hover:text-foreground transition-colors">BuildFromPain ↗</a>
            </div>
          </div>
          <p className="text-xs text-muted-foreground">
            © {new Date().getFullYear()} UserOath
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
