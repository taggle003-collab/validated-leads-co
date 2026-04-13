import { Link } from "react-router-dom";

const Footer = () => {
  return (
    <footer className="border-t border-border py-8">
      <div className="container mx-auto px-4">
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <span className="text-foreground text-sm font-medium">Validated Waitlist</span>

          <div className="flex gap-6 text-xs text-muted-foreground">
            <Link to="/" className="hover:text-foreground transition-colors">Home</Link>
            <Link to="/dashboard" className="hover:text-foreground transition-colors">Dashboard</Link>
            <a href="#pricing" className="hover:text-foreground transition-colors">Pricing</a>
          </div>

          <p className="text-xs text-muted-foreground">
            © {new Date().getFullYear()} Validated Waitlist
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
