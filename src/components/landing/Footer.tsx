import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";

const Footer = () => {
  return (
    <footer className="border-t border-border">
      {/* CTA band */}
      <div className="py-20 border-b border-border">
        <div className="max-w-6xl mx-auto px-6 md:px-10 text-center">
          <h2 className="text-3xl sm:text-4xl font-light text-foreground mb-6" style={{ fontFamily: "'Georgia', 'Times New Roman', serif" }}>
            Ready to <span className="italic text-primary glow-text">validate</span>?
          </h2>
          <p className="text-muted-foreground mb-8 max-w-md mx-auto">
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
      <div className="max-w-6xl mx-auto px-6 md:px-10 py-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="flex items-center gap-6">
            <span className="text-foreground font-semibold text-sm">Validated</span>
            <div className="flex gap-6 text-[13px] text-muted-foreground">
              <Link to="/" className="hover:text-foreground transition-colors">Home</Link>
              <a href="#features" className="hover:text-foreground transition-colors">Features</a>
              <a href="#pricing" className="hover:text-foreground transition-colors">Pricing</a>
              <Link to="/dashboard" className="hover:text-foreground transition-colors">Dashboard</Link>
            </div>
          </div>
          <p className="text-xs text-muted-foreground">
            © {new Date().getFullYear()} Validated
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
