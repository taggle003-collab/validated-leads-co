import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronRight, Menu, X, Play } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import AnimatedShaderBackground from '@/components/ui/animated-shader-background';
import heroDemoVideo from '@/assets/hero-demo.mp4.asset.json';

export function HeroSection() {
  return (
    <>
      <HeroHeader />
      <main>
        <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
          {/* Animated shader background */}
          <AnimatedShaderBackground />
          
          {/* Dark overlay for text readability */}
          <div className="absolute inset-0 z-[1] bg-gradient-to-t from-background via-background/80 to-background/40" />
          
          <div className="relative z-[2] w-full max-w-4xl mx-auto px-6 md:px-10 text-center">
            <Link 
              to="/dashboard"
              className="inline-flex items-center gap-2 rounded-full border border-border bg-secondary px-4 py-1.5 text-xs text-muted-foreground hover:text-foreground hover:border-primary/30 transition-colors mb-8 group"
            >
              Now in public beta
              <ChevronRight className="size-3 text-muted-foreground group-hover:text-primary transition-colors" />
            </Link>

            <h1 className="text-5xl sm:text-6xl md:text-[5rem] font-light tracking-tight text-foreground leading-[1.05]" style={{ fontFamily: "'Georgia', 'Times New Roman', serif" }}>
              Waitlists for{' '}
              <br />
              <span className="italic text-primary glow-text">real</span>{' '}
              <span className="text-primary glow-text">demand</span>
            </h1>

            <p className="mt-8 text-base md:text-lg text-muted-foreground max-w-lg leading-relaxed mx-auto">
              The best way to validate ideas before you build. Charge $1 to separate real customers from tire-kickers.
            </p>

            <div className="mt-10 flex items-center justify-center gap-4">
              <Button size="lg" className="rounded-lg" asChild>
                <Link to="/dashboard">
                  Get Started
                </Link>
              </Button>
              <Button size="lg" variant="ghost" className="text-muted-foreground hover:text-foreground" asChild>
                <Link to="/waitlist/demo">
                  See Demo
                </Link>
              </Button>
            </div>

            {/* Product demo video */}
            <div className="mt-14 sm:mt-20 relative max-w-4xl mx-auto">
              <div className="absolute -inset-4 sm:-inset-6 bg-gradient-to-br from-primary/30 via-accent/10 to-primary/20 rounded-3xl blur-3xl opacity-60" />
              <div className="relative rounded-xl sm:rounded-2xl overflow-hidden border border-border bg-card shadow-2xl glow-sm">
                {/* Browser chrome */}
                <div className="flex items-center gap-1.5 px-3 sm:px-4 py-2 sm:py-2.5 border-b border-border bg-secondary/50">
                  <div className="h-2 w-2 sm:h-2.5 sm:w-2.5 rounded-full bg-destructive/60" />
                  <div className="h-2 w-2 sm:h-2.5 sm:w-2.5 rounded-full bg-yellow-500/60" />
                  <div className="h-2 w-2 sm:h-2.5 sm:w-2.5 rounded-full bg-primary/60" />
                  <div className="ml-3 sm:ml-4 flex-1 max-w-xs mx-auto rounded-md bg-background/60 px-2 sm:px-3 py-0.5 sm:py-1 text-[9px] sm:text-[10px] text-muted-foreground text-center">
                    validated.app/waitlist
                  </div>
                  <div className="hidden sm:flex items-center gap-1 text-[10px] text-muted-foreground">
                    <Play className="h-2.5 w-2.5" /> Live demo
                  </div>
                </div>
                <video
                  src={heroDemoVideo.url}
                  autoPlay
                  loop
                  muted
                  playsInline
                  className="w-full h-auto block"
                  poster=""
                />
              </div>
            </div>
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
      <nav
        className={cn(
          'fixed z-20 w-full transition-all duration-300 border-b',
          isScrolled
            ? 'bg-background/80 backdrop-blur-xl border-border'
            : 'bg-transparent border-transparent'
        )}
      >
        <div className="max-w-6xl mx-auto px-6 md:px-10">
          <div className="flex items-center justify-between h-14">
            <Link to="/" className="flex items-center gap-2">
              <span className="text-foreground font-semibold text-sm tracking-tight">Validated</span>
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
              <ul className="flex gap-6 text-[13px]">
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
                <Button variant="ghost" size="sm" className="text-muted-foreground text-[13px]" asChild>
                  <Link to="/dashboard">Log in</Link>
                </Button>
                <Button size="sm" className="text-[13px] rounded-lg" asChild>
                  <Link to="/dashboard">
                    Get Started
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
