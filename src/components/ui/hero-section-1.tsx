import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronRight, Menu, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export function HeroSection() {
  return (
    <>
      <HeroHeader />
      <main>
        <section className="min-h-[90vh] flex items-center justify-center">
          <div className="mx-auto max-w-3xl px-6 text-center">
            <p className="text-xs tracking-[0.2em] uppercase text-muted-foreground mb-6">
              Paid waitlist validation
            </p>

            <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight text-foreground leading-[1.1]">
              Stop collecting
              <br />
              fake waitlist users
            </h1>

            <p className="mt-6 text-base text-muted-foreground max-w-lg mx-auto leading-relaxed">
              Charge $1 for early access and instantly separate real customers from tire-kickers. Build with confidence.
            </p>

            <div className="mt-10 flex items-center justify-center gap-3">
              <Button size="lg" asChild>
                <Link to="/dashboard">
                  Create Waitlist
                  <ArrowRight className="ml-2 size-4" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link to="/waitlist/demo">
                  See Demo
                </Link>
              </Button>
            </div>

            <p className="mt-6 text-xs text-muted-foreground">
              Free to start · No credit card required
            </p>
          </div>
        </section>
      </main>
    </>
  );
}

const menuItems = [
  { name: 'Features', href: '#features' },
  { name: 'How It Works', href: '#how-it-works' },
  { name: 'Pricing', href: '#pricing' },
];

const HeroHeader = () => {
  const [menuState, setMenuState] = React.useState(false);
  const [isScrolled, setIsScrolled] = React.useState(false);

  React.useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header>
      <nav className="fixed z-20 w-full px-4">
        <div
          className={cn(
            'mx-auto mt-2 max-w-5xl rounded-xl px-4 py-3 transition-all duration-300 lg:px-6',
            isScrolled
              ? 'border border-border bg-background/80 backdrop-blur-md'
              : 'border border-transparent'
          )}
        >
          <div className="flex items-center justify-between">
            <Link to="/" className="flex items-center gap-2">
              <span className="text-foreground font-semibold text-sm tracking-tight">Validated Waitlist</span>
            </Link>

            <button
              onClick={() => setMenuState(!menuState)}
              aria-label={menuState ? 'Close Menu' : 'Open Menu'}
              className="relative z-20 -m-2.5 block cursor-pointer p-2.5 lg:hidden"
            >
              <Menu className={cn('m-auto size-5 duration-200 text-foreground', menuState && 'rotate-180 scale-0 opacity-0')} />
              <X className={cn('absolute inset-0 m-auto size-5 duration-200 text-foreground', !menuState && '-rotate-180 scale-0 opacity-0')} />
            </button>

            <div className="hidden lg:flex items-center gap-8">
              <ul className="flex gap-8 text-sm">
                {menuItems.map((item, index) => (
                  <li key={index}>
                    <a
                      href={item.href}
                      className="text-muted-foreground hover:text-foreground transition-colors duration-150"
                    >
                      {item.name}
                    </a>
                  </li>
                ))}
              </ul>

              <div className="flex items-center gap-2">
                <Button variant="ghost" size="sm" asChild>
                  <Link to="/dashboard">Login</Link>
                </Button>
                <Button size="sm" asChild>
                  <Link to="/dashboard">
                    Get Started
                    <ChevronRight className="ml-1 size-3.5" />
                  </Link>
                </Button>
              </div>
            </div>

            {/* Mobile menu */}
            <div
              className={cn(
                'bg-background fixed inset-x-0 top-0 z-10 h-fit w-full border-b border-border p-6 pt-20 transition-all duration-300 lg:hidden',
                menuState ? 'translate-y-0 opacity-100' : '-translate-y-full opacity-0 pointer-events-none'
              )}
            >
              <ul className="space-y-4 text-sm mb-6">
                {menuItems.map((item, index) => (
                  <li key={index}>
                    <a
                      href={item.href}
                      onClick={() => setMenuState(false)}
                      className="text-muted-foreground hover:text-foreground block transition-colors"
                    >
                      {item.name}
                    </a>
                  </li>
                ))}
              </ul>
              <div className="flex flex-col gap-2">
                <Button variant="outline" size="sm" asChild>
                  <Link to="/dashboard">Login</Link>
                </Button>
                <Button size="sm" asChild>
                  <Link to="/dashboard">Get Started</Link>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </nav>
    </header>
  );
};

export default HeroSection;
