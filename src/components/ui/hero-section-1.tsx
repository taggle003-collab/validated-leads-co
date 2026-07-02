import React, { Suspense, lazy } from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight, Menu, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useAuth } from '@/contexts/AuthContext';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
const AnimatedShaderBackground = lazy(() => import('@/components/ui/animated-shader-background'));
import logo from '@/assets/useroath-logo.png';

export function HeroSection() {
  return (
    <>
      <HeroHeader />
      <main>
        <section className="relative min-h-screen flex items-start md:items-center justify-center overflow-hidden pt-24 md:pt-0">
          {/* Animated shader background (lazy-loaded; falls back to a static gradient) */}
          <Suspense fallback={<div className="absolute inset-0 bg-gradient-to-br from-background via-background to-primary/10" />}>
            <AnimatedShaderBackground />
          </Suspense>
          
          {/* Dark overlay for text readability */}
          <div className="absolute inset-0 z-[1] bg-gradient-to-t from-background via-background/80 to-background/40" />
          
          <div className="relative z-[2] w-full max-w-4xl mx-auto px-6 md:px-10 text-center">
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-4 py-1.5 text-xs md:text-sm text-primary mb-6">
              Turn Signups Into Verified Users
            </div>
            <h1 className="text-4xl sm:text-6xl md:text-[5rem] font-light tracking-tight text-foreground leading-[1.05]" style={{ fontFamily: "'Georgia', 'Times New Roman', serif" }}>
              <span className="block whitespace-nowrap text-4xl sm:text-6xl md:text-[5rem]">Get Paid Through</span>
              <span className="block whitespace-nowrap text-4xl sm:text-6xl md:text-[5rem]">
                <span className="italic text-primary glow-text">Your</span>{' '}
                <span className="text-primary glow-text">Waitlist</span>
              </span>
            </h1>

            <p className="mt-8 text-base md:text-lg text-muted-foreground max-w-lg leading-relaxed mx-auto">
              Collect users who are actually serious, not bots, spam, or curiosity clicks. Add a small $1 commitment before access and instantly filter high-intent users for your waitlist.
            </p>

            <div className="mt-10 flex items-center justify-center gap-4">
              <Button size="lg" className="rounded-lg" asChild>
                <Link to="/signup">
                  Get Started
                </Link>
              </Button>
              <Button size="lg" variant="outline" className="rounded-lg" asChild>
                <Link to="/waitlist/demo">
                  View Demo
                </Link>
              </Button>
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
  { name: 'Blog', href: '/blog' },
];

const HeroHeader = () => {
  const [menuState, setMenuState] = React.useState(false);
  const [isScrolled, setIsScrolled] = React.useState(false);
  const { user, profile, loading } = useAuth();
  const initials = (profile?.name || user?.displayName || user?.email || 'U')
    .split(' ')
    .map((s) => s[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  React.useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header>
      <nav
        className={cn(
          'relative z-20 w-full border-b border-border bg-background'
        )}
      >
        <div className="max-w-6xl mx-auto px-6 md:px-10">
          <div className="flex items-center justify-between h-14">
            <Link to="/" className="flex items-center gap-2">
              <img src={logo} alt="UserOath logo" className="h-6 w-6" />
              <span className="text-foreground font-semibold text-sm tracking-tight">UserOath</span>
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
                {loading ? null : user ? (
                  <>
                    <Button size="sm" variant="ghost" className="text-[13px]" asChild>
                      <Link to="/dashboard">Dashboard</Link>
                    </Button>
                    <Link to="/dashboard/settings" className="flex items-center gap-2 group">
                      <Avatar className="h-8 w-8 border border-border group-hover:border-primary/60 transition-colors">
                        <AvatarImage src={profile?.profileImage || ''} alt={profile?.name || 'Profile'} />
                        <AvatarFallback className="text-[11px] bg-primary/10 text-primary">{initials}</AvatarFallback>
                      </Avatar>
                    </Link>
                  </>
                ) : (
                  <>
                    <Button variant="ghost" size="sm" className="text-muted-foreground text-[13px]" asChild>
                      <Link to="/login">Log in</Link>
                    </Button>
                    <Button size="sm" className="text-[13px] rounded-lg" asChild>
                      <Link to="/signup">Start Verifying Users</Link>
                    </Button>
                  </>
                )}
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
                {loading ? null : user ? (
                  <>
                    <Button size="sm" asChild onClick={() => setMenuState(false)}>
                      <Link to="/dashboard">Go to Dashboard</Link>
                    </Button>
                    <Button size="sm" variant="outline" asChild onClick={() => setMenuState(false)}>
                      <Link to="/dashboard/settings">{profile?.name || user.email}</Link>
                    </Button>
                  </>
                ) : (
                  <>
                    <Button variant="outline" size="sm" asChild>
                      <Link to="/login">Log in</Link>
                    </Button>
                    <Button size="sm" asChild>
                      <Link to="/signup">Start Verifying Users</Link>
                    </Button>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </nav>
    </header>
  );
};

export default HeroSection;
