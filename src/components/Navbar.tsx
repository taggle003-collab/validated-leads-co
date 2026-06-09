import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import ThemeToggle from "@/components/ThemeToggle";
import logo from "@/assets/useroath-logo.png";

const Navbar = () => {
  return (
    <nav className="bg-background/80 backdrop-blur-xl border-b border-border">
      <div className="max-w-6xl mx-auto flex h-14 items-center justify-between px-6 md:px-10">
        <Link to="/" className="flex items-center gap-2">
          <img src={logo} alt="UserOath logo" className="h-6 w-6" />
          <span className="text-foreground font-semibold text-sm">UserOath</span>
        </Link>

        <div className="flex items-center gap-3">
          <ThemeToggle className="h-8 w-8 text-muted-foreground hover:text-foreground" />
          <Button variant="ghost" size="sm" className="text-muted-foreground text-[13px]" asChild>
            <Link to="/dashboard">Dashboard</Link>
          </Button>
          <Button size="sm" className="text-[13px] rounded-lg" asChild>
            <Link to="/dashboard">Create Waitlist</Link>
          </Button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
