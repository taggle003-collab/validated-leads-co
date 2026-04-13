import { Zap } from "lucide-react";
import { Link } from "react-router-dom";

const Footer = () => {
  return (
    <footer className="border-t border-border py-12">
      <div className="container mx-auto px-4">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <Link to="/" className="flex items-center gap-2 font-bold">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-primary to-accent">
              <Zap className="h-3.5 w-3.5 text-primary-foreground" />
            </div>
            <span className="text-foreground">Validated</span>
            <span className="gradient-text">Waitlist</span>
          </Link>

          <div className="flex gap-6 text-sm text-muted-foreground">
            <Link to="/" className="hover:text-foreground transition-colors">Home</Link>
            <Link to="/dashboard" className="hover:text-foreground transition-colors">Dashboard</Link>
            <a href="#pricing" className="hover:text-foreground transition-colors">Pricing</a>
          </div>

          <p className="text-sm text-muted-foreground">
            © {new Date().getFullYear()} Validated Waitlist
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
