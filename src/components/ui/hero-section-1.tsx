import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronRight, Menu, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { AnimatedGroup } from '@/components/ui/animated-group';
import { TextEffect } from '@/components/ui/text-effect';
import { cn } from '@/lib/utils';

const transitionVariants = {
  item: {
    hidden: {
      opacity: 0,
      filter: 'blur(12px)',
      y: 12,
    },
    visible: {
      opacity: 1,
      filter: 'blur(0px)',
      y: 0,
      transition: {
        type: 'spring' as const,
        bounce: 0.3,
        duration: 1.5,
      },
    },
  },
};

export function HeroSection() {
  return (
    <>
      <HeroHeader />
      <main className="overflow-hidden">
        <section>
          <div className="relative pt-24 md:pt-36">
            <div className="absolute inset-0 -z-10 size-full [background:radial-gradient(125%_125%_at_50%_10%,transparent_40%,hsl(var(--primary))_100%)]" />
            <div className="absolute inset-x-0 top-0 -z-10 h-24 bg-gradient-to-b from-background to-transparent" />
            <div className="absolute inset-x-0 bottom-0 -z-10 h-24 bg-gradient-to-t from-background to-transparent" />

            <div className="mx-auto max-w-7xl px-6">
              <div className="text-center sm:mx-auto lg:mr-auto lg:mt-0">
                <AnimatedGroup preset="slide">
                  <Link
                    to="#"
                    className="hover:bg-muted mx-auto flex w-fit items-center gap-4 rounded-full border border-border bg-muted/50 p-1 pr-3 shadow-md shadow-primary/5 transition-colors duration-300"
                  >
                    <span className="bg-primary text-primary-foreground block rounded-full px-4 py-1 text-xs font-semibold">
                      New
                    </span>
                    <span className="text-sm text-foreground">Introducing Support for AI Models</span>
                    <ChevronRight className="size-4 text-muted-foreground" />
                  </Link>

                  <TextEffect
                    preset="blur"
                    per="word"
                    as="h1"
                    className="mt-8 text-balance text-4xl font-bold md:text-7xl lg:mt-16 text-foreground"
                  >
                    Modern Solutions for Customer Engagement
                  </TextEffect>

                  <TextEffect
                    per="word"
                    as="p"
                    preset="fade"
                    delay={0.5}
                    className="mx-auto mt-8 max-w-2xl text-balance text-lg text-muted-foreground"
                  >
                    Highly customizable components for building modern websites and applications that look and feel the way you mean it.
                  </TextEffect>

                  <div className="mt-12 flex flex-col items-center justify-center gap-2 sm:flex-row">
                    <Button size="lg" asChild>
                      <Link to="/dashboard">
                        <span className="text-nowrap">Start Building</span>
                        <ArrowRight className="ml-1 size-4" />
                      </Link>
                    </Button>
                    <Button size="lg" variant="ghost" asChild>
                      <Link to="#" className="text-muted-foreground">
                        Request a demo
                        <ArrowRight className="ml-1 size-4" />
                      </Link>
                    </Button>
                  </div>
                </AnimatedGroup>

                <AnimatedGroup
                  variants={{
                    container: {
                      hidden: { opacity: 0 },
                      visible: {
                        opacity: 1,
                        transition: { staggerChildren: 0.05, delayChildren: 0.75 },
                      },
                    },
                    ...transitionVariants,
                  }}
                  className="mt-12 sm:mt-20"
                >
                  <div className="relative mx-auto max-w-4xl overflow-hidden rounded-2xl border border-border bg-background shadow-lg">
                    <img
                      src="https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=2878&q=80"
                      alt="App dashboard screenshot"
                      className="w-full"
                    />
                  </div>
                </AnimatedGroup>
              </div>
            </div>
          </div>

          <div className="mx-auto max-w-7xl px-6 py-16">
            <div className="text-center">
              <span className="text-muted-foreground font-medium">
                Meet Our Customers
              </span>
            </div>
            <AnimatedGroup
              preset="blur"
              className="mt-8 flex flex-wrap items-center justify-center gap-x-12 gap-y-8"
            >
              <img
                className="h-5 w-fit dark:invert opacity-60"
                src="https://html.tailus.io/blocks/customers/nvidia.svg"
                alt="Nvidia Logo"
                height="20"
                width="auto"
              />
              <img
                className="h-5 w-fit dark:invert opacity-60"
                src="https://html.tailus.io/blocks/customers/column.svg"
                alt="Column Logo"
                height="20"
                width="auto"
              />
              <img
                className="h-5 w-fit dark:invert opacity-60"
                src="https://html.tailus.io/blocks/customers/github.svg"
                alt="GitHub Logo"
                height="20"
                width="auto"
              />
              <img
                className="h-5 w-fit dark:invert opacity-60"
                src="https://html.tailus.io/blocks/customers/nike.svg"
                alt="Nike Logo"
                height="20"
                width="auto"
              />
              <img
                className="h-5 w-fit dark:invert opacity-60"
                src="https://html.tailus.io/blocks/customers/lemonsqueezy.svg"
                alt="Lemon Squeezy Logo"
                height="20"
                width="auto"
              />
              <img
                className="h-5 w-fit dark:invert opacity-60"
                src="https://html.tailus.io/blocks/customers/laravel.svg"
                alt="Laravel Logo"
                height="20"
                width="auto"
              />
              <img
                className="h-5 w-fit dark:invert opacity-60"
                src="https://html.tailus.io/blocks/customers/lilly.svg"
                alt="Lilly Logo"
                height="20"
                width="auto"
              />
              <img
                className="h-5 w-fit dark:invert opacity-60"
                src="https://html.tailus.io/blocks/customers/openai.svg"
                alt="OpenAI Logo"
                height="20"
                width="auto"
              />
            </AnimatedGroup>
          </div>
        </section>
      </main>
    </>
  );
}

const menuItems = [
  { name: 'Features', href: '#link' },
  { name: 'Solution', href: '#link' },
  { name: 'Pricing', href: '#link' },
  { name: 'About', href: '#link' },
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
      <nav
        data-state={isScrolled ? 'scrolled' : 'top'}
        className="fixed z-20 w-full px-2"
      >
        <div
          className={cn(
            'mx-auto mt-2 max-w-6xl rounded-2xl border border-transparent px-4 py-2 transition-all duration-300 lg:px-8',
            isScrolled && 'border-border bg-background/80 backdrop-blur-lg shadow-sm'
          )}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Link to="/" aria-label="home" className="flex items-center space-x-2">
                <Logo />
              </Link>

              <button
                onClick={() => setMenuState(!menuState)}
                aria-label={menuState ? 'Close Menu' : 'Open Menu'}
                className="relative z-20 -m-2.5 -mr-4 block cursor-pointer p-2.5 lg:hidden"
              >
                <Menu className={cn('m-auto size-6 duration-200 text-foreground', menuState && 'rotate-180 scale-0 opacity-0')} />
                <X className={cn('absolute inset-0 m-auto size-6 duration-200 text-foreground', !menuState && '-rotate-180 scale-0 opacity-0')} />
              </button>
            </div>

            <div className="hidden lg:block">
              <ul className="flex gap-8 text-sm">
                {menuItems.map((item, index) => (
                  <li key={index}>
                    <Link
                      to={item.href}
                      className="text-muted-foreground hover:text-foreground block duration-150"
                    >
                      {item.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div
              className={cn(
                'bg-background fixed inset-x-0 top-0 z-10 mb-6 h-fit w-full flex-wrap gap-6 rounded-3xl border border-border p-6 shadow-2xl shadow-primary/5 transition-[opacity,transform,display] duration-300 md:flex-nowrap lg:relative lg:flex lg:w-fit lg:gap-0 lg:space-y-0 lg:border-transparent lg:bg-transparent lg:p-0 lg:shadow-none',
                menuState ? 'visible flex translate-y-16 opacity-100 lg:translate-y-0' : 'invisible hidden translate-y-8 opacity-0 lg:visible lg:flex lg:translate-y-0 lg:opacity-100'
              )}
            >
              <div className="lg:hidden">
                <ul className="space-y-6 text-base">
                  {menuItems.map((item, index) => (
                    <li key={index}>
                      <Link
                        to={item.href}
                        className="text-muted-foreground hover:text-foreground block duration-150"
                      >
                        {item.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="flex w-full flex-col gap-3 sm:flex-row lg:w-fit lg:gap-2">
                <Button variant="outline" size="sm" asChild>
                  <Link to="/dashboard">Login</Link>
                </Button>
                <Button variant="outline" size="sm" asChild>
                  <Link to="/dashboard">Sign Up</Link>
                </Button>
                <Button size="sm" asChild>
                  <Link to="/dashboard">
                    Get Started
                    <ChevronRight className="ml-1 size-4" />
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </nav>
    </header>
  );
};

const Logo = ({ className }: { className?: string }) => {
  return (
    <svg
      className={cn('size-7 text-primary', className)}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M12 2L2 7L12 12L22 7L12 2Z"
        fill="currentColor"
        opacity="0.8"
      />
      <path
        d="M2 17L12 22L22 17"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M2 12L12 17L22 12"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};

export default HeroSection;
