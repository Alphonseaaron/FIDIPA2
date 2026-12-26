import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion, useScroll, useSpring } from 'framer-motion';
import { ArrowUpRight, Menu, Moon, Smartphone, Sun, X } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { Button } from './ui/Button';

interface NavEntry {
  id: string;
  label: string;
  route?: string;
}

const NAV_ITEMS: NavEntry[] = [
  { id: 'home', label: 'Overview', route: '/' },
  { id: 'about', label: 'Mission' },
  { id: 'programs', label: 'Programs', route: '/programs' },
  { id: 'gallery', label: 'Archive', route: '/gallery' },
  { id: 'team', label: 'Leadership' },
  { id: 'contact', label: 'Contact', route: '/contact' },
];

export const Navbar: React.FC = () => {
  const { theme, toggleTheme } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeId, setActiveId] = useState('home');
  const scrollLockUntilRef = useRef(0);
  const settleTimerRef = useRef<number | null>(null);

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 260, damping: 34, restDelta: 0.001 });

  const isHome = location.pathname === '/' || location.pathname === '';

  const syncActiveSection = useCallback(() => {
    const sections = Array.from(document.querySelectorAll<HTMLElement>('main section[id]'));
    if (sections.length === 0) return;

    const probe = window.scrollY + 180;
    let current = sections[0].id;
    for (const sec of sections) {
      const docTop = sec.getBoundingClientRect().top + window.scrollY;
      if (probe >= docTop) current = sec.id;
    }

    // Map Home-only subsections cleanly to top nav indicators
    if (current === 'partners') current = 'team';
    setActiveId(current);
  }, []);

  useEffect(() => {
    return () => {
      if (settleTimerRef.current !== null) {
        window.clearTimeout(settleTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    const state = location.state as { scrollTo?: string } | null;

    if (location.pathname.startsWith('/programs')) {
      setActiveId('programs');
    } else if (location.pathname.startsWith('/gallery')) {
      setActiveId('gallery');
    } else if (location.pathname.startsWith('/contact')) {
      setActiveId('contact');
    } else if (location.pathname.startsWith('/contribute')) {
      setActiveId('contribute');
    } else if (state?.scrollTo) {
      setActiveId(state.scrollTo);
      scrollLockUntilRef.current = performance.now() + 950;
      if (settleTimerRef.current !== null) window.clearTimeout(settleTimerRef.current);
      settleTimerRef.current = window.setTimeout(syncActiveSection, 1000);
    } else if (performance.now() >= scrollLockUntilRef.current) {
      setActiveId('home');
    }
  }, [location.pathname, location.state, syncActiveSection]);

  useEffect(() => {
    if (!isHome) return;
    const onScroll = () => {
      if (performance.now() < scrollLockUntilRef.current) return;
      syncActiveSection();
    };
    if (performance.now() >= scrollLockUntilRef.current) {
      syncActiveSection();
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [isHome, syncActiveSection]);

  const handleNav = (item: NavEntry) => {
    setMobileOpen(false);

    if (item.route && item.route !== '/') {
      navigate(item.route);
      return;
    }

    if (item.id === 'home') {
      if (isHome) {
        setActiveId('home');
        scrollLockUntilRef.current = performance.now() + 850;
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        navigate('/');
      }
      return;
    }

    if (isHome) {
      const el = document.getElementById(item.id);
      if (el) {
        setActiveId(item.id);
        scrollLockUntilRef.current = performance.now() + 850;
        const top = el.getBoundingClientRect().top + window.scrollY - 56;
        window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
        if (settleTimerRef.current !== null) window.clearTimeout(settleTimerRef.current);
        settleTimerRef.current = window.setTimeout(syncActiveSection, 900);
      }
    } else {
      navigate('/', { state: { scrollTo: item.id } });
    }
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border bg-background/85 backdrop-blur-md">
      {/* WCAG 2.2 AA Skip to Main Content Link */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2.5 focus:left-3 focus:z-[150] focus:rounded-md focus:border focus:border-primary focus:bg-background focus:px-3.5 focus:py-2 focus:text-xs focus:font-semibold focus:text-foreground focus:shadow-sm"
      >
        Skip to main content
      </a>

      {/* Subtle 2px Scroll Progress Hairline */}
      <motion.div
        aria-hidden="true"
        style={{ scaleX }}
        className="pointer-events-none absolute top-0 left-0 right-0 h-[2px] origin-left bg-primary"
      />

      <div className="mx-auto flex h-14 max-w-[1200px] items-center justify-between border-x border-border/80 px-4 sm:px-6">
        {/* Crisp Brand Lockup */}
        <Link
          to="/"
          onClick={() => {
            if (isHome) {
              setActiveId('home');
              scrollLockUntilRef.current = performance.now() + 850;
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }
          }}
          className="flex shrink-0 items-center gap-2.5"
          aria-label="FIDIPA Home"
        >
          <img
            src={theme === 'dark' ? './assets/fidipa-logo-dark.png' : './assets/fidipa-logo-light.png'}
            alt="FIDIPA Logo"
            className="h-8 w-auto object-contain"
          />
          <span className="h-4 w-px bg-border" aria-hidden="true" />
          <span className="text-[14px] font-semibold tracking-[0.04em] text-foreground">
            FIDIPA
          </span>
        </Link>

        {/* Minimalist Desktop Navigation */}
        <nav aria-label="Primary Navigation" className="hidden h-full items-center gap-1 lg:flex">
          {NAV_ITEMS.map((item) => {
            const active = activeId === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNav(item)}
                aria-current={active ? 'page' : undefined}
                className={`relative flex h-full items-center px-3 text-[13px] font-medium transition-colors ${
                  active ? 'text-foreground' : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                <span>{item.label}</span>
                <span
                  aria-hidden="true"
                  className={`pointer-events-none absolute right-2 bottom-0 left-2 h-[2px] origin-center bg-primary transition-all duration-200 ${
                    active ? 'scale-x-100 opacity-100' : 'scale-x-0 opacity-0'
                  }`}
                />
              </button>
            );
          })}
        </nav>

        {/* Crisp shadcn Right Controls */}
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            title={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            className="h-9 w-9"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </Button>

          <Link to="/contact" className="hidden xl:inline-flex">
            <Button type="button" variant="outline" size="sm" className="h-9 px-3">
              <span>Partner with us</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Button>
          </Link>

          <Link to="/contribute">
            <Button
              type="button"
              variant="primary"
              size="sm"
              className="inline-flex h-9 px-2.5 sm:px-3.5"
            >
              <Smartphone className="h-3.5 w-3.5" />
              <span>Contribute</span>
            </Button>
          </Link>

          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="h-9 w-9 lg:hidden"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </Button>
        </div>
      </div>

      {/* Crisp Mobile Dropdown Sheet */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="overflow-hidden border-t border-border bg-background lg:hidden"
          >
            <div className="mx-auto max-w-[1200px] space-y-1 px-4 py-3">
              {NAV_ITEMS.map((item) => {
                const active = activeId === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleNav(item)}
                    className={`flex w-full items-center justify-between rounded-md px-3 py-2 text-left text-sm font-medium transition-colors ${
                      active
                        ? 'bg-muted text-foreground'
                        : 'text-muted-foreground hover:bg-muted/60 hover:text-foreground'
                    }`}
                  >
                    <span>{item.label}</span>
                    {active && <span className="h-1.5 w-1.5 rounded-full bg-primary" />}
                  </button>
                );
              })}
              <div className="grid grid-cols-1 gap-2 pt-2">
                <Link to="/contribute" onClick={() => setMobileOpen(false)}>
                  <Button type="button" variant="primary" size="md" className="w-full">
                    <Smartphone className="h-4 w-4" />
                    <span>Contribute via M-Pesa</span>
                  </Button>
                </Link>
                <Link to="/contact" onClick={() => setMobileOpen(false)}>
                  <Button type="button" variant="outline" size="md" className="w-full">
                    <span>Partner with us</span>
                    <ArrowUpRight className="h-4 w-4" />
                  </Button>
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};
