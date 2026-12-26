import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';

const useCurrentYear = (): number => {
  const getYear = () => new Date().getFullYear();
  const [year, setYear] = useState<number>(getYear);

  useEffect(() => {
    const syncYear = () => setYear(getYear());
    // Re-check periodically and whenever the user returns to the tab (handles New Year rollover)
    const intervalId = window.setInterval(syncYear, 60 * 60 * 1000);
    document.addEventListener('visibilitychange', syncYear);
    return () => {
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', syncYear);
    };
  }, []);

  return year;
};

export const Footer: React.FC = () => {
  const { theme } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();
  const isHome = location.pathname === '/' || location.pathname === '';
  const currentYear = useCurrentYear();

  const goSection = (id: string) => {
    if (isHome) {
      const el = document.getElementById(id);
      if (el) {
        const top = el.getBoundingClientRect().top + window.scrollY - 56;
        window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
      }
    } else {
      navigate('/', { state: { scrollTo: id } });
    }
  };

  return (
    <footer className="bg-background text-foreground">
      <div className="mx-auto max-w-[1200px] border-x border-border/80">
        <div className="grid grid-cols-1 gap-10 px-5 py-14 sm:px-8 md:grid-cols-12">
          {/* Brand Summary */}
          <div className="md:col-span-5">
            <Link
              to="/"
              onClick={() => isHome && window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="inline-flex items-center gap-2.5"
            >
              <img
                src={theme === 'dark' ? './assets/fidipa-logo-dark.png' : './assets/fidipa-logo-light.png'}
                alt="FIDIPA Logo"
                className="h-9 w-auto object-contain"
              />
              <span className="h-4 w-px bg-border" aria-hidden="true" />
              <span className="text-[14px] font-semibold tracking-[0.04em]">FIDIPA</span>
            </Link>

            <p className="mt-4 max-w-[38ch] text-[13.5px] leading-[1.7] text-muted-foreground">
              Friendly Integrated Development Initiative in Poverty Alleviation — a grassroots,
              faith-based National NGO registered in Kenya in 2007.
            </p>
          </div>

          {/* Navigation */}
          <div className="md:col-span-2">
            <h4 className="font-mono text-[11px] uppercase tracking-[0.12em] text-muted-foreground">
              Directory
            </h4>
            <ul className="mt-3.5 space-y-2 text-[13px] text-muted-foreground">
              <li>
                <button type="button" onClick={() => goSection('home')} className="hover:text-foreground">
                  Overview
                </button>
              </li>
              <li>
                <button type="button" onClick={() => goSection('about')} className="hover:text-foreground">
                  Mission &amp; Values
                </button>
              </li>
              <li>
                <button type="button" onClick={() => goSection('team')} className="hover:text-foreground">
                  Leadership
                </button>
              </li>
              <li>
                <button type="button" onClick={() => goSection('partners')} className="hover:text-foreground">
                  Partners
                </button>
              </li>
              <li>
                <Link to="/contribute" className="font-medium text-brand-ink hover:underline">
                  Support via M-Pesa
                </Link>
              </li>
              <li>
                <Link to="/gallery" className="hover:text-foreground">
                  Photo Archive
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-foreground">
                  Contact
                </Link>
              </li>
            </ul>
          </div>

          {/* Programs */}
          <div className="md:col-span-3">
            <h4 className="font-mono text-[11px] uppercase tracking-[0.12em] text-muted-foreground">
              Initiatives
            </h4>
            <ul className="mt-3.5 space-y-2 text-[13px] text-muted-foreground">
              <li>
                <Link to="/programs/women-land-rights-food-security" className="hover:text-foreground">
                  Women&apos;s Land Rights
                </Link>
              </li>
              <li>
                <Link to="/programs/women-leadership-socio-economic" className="hover:text-foreground">
                  Women&apos;s Leadership
                </Link>
              </li>
              <li>
                <Link to="/programs/climate-justice-resilience" className="hover:text-foreground">
                  Climate Justice &amp; Livelihoods
                </Link>
              </li>
              <li>
                <Link to="/programs/youth-engagement" className="hover:text-foreground">
                  Youth Soft Skills &amp; Advocacy
                </Link>
              </li>
              <li>
                <Link to="/programs" className="font-medium text-brand-ink hover:underline">
                  All 8 Programs →
                </Link>
              </li>
            </ul>
          </div>

          {/* Offices */}
          <div className="md:col-span-2">
            <h4 className="font-mono text-[11px] uppercase tracking-[0.12em] text-muted-foreground">
              Offices
            </h4>
            <ul className="mt-3.5 space-y-2 text-[13px] text-muted-foreground">
              <li>Kisumu Obambo</li>
              <li>Kayole, Nairobi</li>
              <li>
                <a href="tel:+254735443379" className="hover:text-foreground">
                  +254 735 443 379
                </a>
              </li>
              <li>
                <a
                  href="https://x.com/FidipaKenya"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-foreground"
                >
                  @FidipaKenya
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border px-5 py-5 pr-16 text-[12px] text-muted-foreground sm:px-8 sm:pr-20 min-[1360px]:pr-8">
          <p>
            © <time dateTime={String(currentYear)}>{currentYear}</time> FIDIPA — Friendly Integrated
            Development Initiative in Poverty Alleviation. All rights reserved.
          </p>
          <p className="font-mono text-[11px]">Registered under the NGO Coordination Act of Kenya</p>
        </div>
      </div>
    </footer>
  );
};
