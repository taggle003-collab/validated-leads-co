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
        <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
          {/* Subtle gradient background */}
          <div className="absolute inset-0 stripe-grid opacity-30" />
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[600px] bg-primary/5 rounded-full blur-[120px]" />
          
          <div className="relative mx-auto max-w-4xl px-6 text-center pt-20">
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-4 py-1.5 text-xs text-primary mb-8">
              <span className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
              Now in public beta
            </div>

            <h1 className="text-5xl sm:text-6xl md:text-7xl font-bold tracking-tight text-foreground leading-[1.05]">
              Validate demand
              <br />
              <span className="gradient-text">before you build</span>
            </h1>

            <p className="mt-6 text-lg text-muted-foreground max-w-xl mx-auto leading-relaxed">
              Charge $1 for early access. Instantly separate real customers 
              from tire-kickers. Launch with confidence.
            </p>

            <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
              <Button size="xl" className="w-full sm:w-auto" asChild>
                <Link to="/dashboard">
                  Start for free
                  <ArrowRight className="ml-2 size-4" />
                </Link>
              </Button>
              <Button size="xl" variant="outline" className="w-full sm:w-auto" asChild>
                <Link to="/waitlist/demo">
                  See live demo
                </Link>
              </Button>
            </div>

            <p className="mt-6 text-sm text-muted-foreground">
              No credit card required · Free forever plan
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
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header>
      <nav className="fixed z-20 w-full">
        <div
          className={cn(
            'mx-auto max-w-6xl px-6 py-4 transition-all duration-300',
            isScrolled && 'py-3'
          )}
        >
          <div
            className={cn(
              'flex items-center justify-between rounded-2xl px-6 py-3 transition-all duration-300',
              isScrolled
                ? 'bg-card/90 backdrop-blur-xl border border-border shadow-lg shadow-background/50'
                : ''
            )}
          >
            <Link to="/" className="flex items-center gap-2.5">
              <div className="h-7 w-7 rounded-lg bg-primary flex items-center justify-center">
                <span className="text-primary-foreground font-bold text-xs">V</span>
              </div>
              <span className="text-foreground font-semibold text-sm">Validated</span>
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
                      className="text-muted-foreground hover:text-foreground transition-colors duration-200"
                    >
                      {item.name}
                    </a>
                  </li>
                ))}
              </ul>

              <div className="flex items-center gap-3">
                <Button variant="ghost" size="sm" asChild>
                  <Link to="/dashboard">Log in</Link>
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
                'bg-card fixed inset-x-0 top-0 z-10 h-fit w-full border-b border-border p-6 pt-24 transition-all duration-300 lg:hidden',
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
                  <Link to="/dashboard">Log in</Link>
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
