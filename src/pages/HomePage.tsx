import React, { useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowUpRight, Mail, Smartphone } from 'lucide-react';
import { HeroSection } from '../components/HeroSection';
import { AboutSection } from '../components/AboutSection';
import { ProgramsSection } from '../components/ProgramsSection';
import { GalleryBentoSection } from '../components/GalleryBentoSection';
import { LeadershipSection } from '../components/LeadershipSection';
import { PartnersSection } from '../components/PartnersSection';
import { Button } from '../components/ui/Button';
import { SectionFrame } from '../components/ui/SectionFrame';

/**
 * Concise, High-Craft Executive Landing Page
 * Dedicated pages handle deep workflows:
 * - /programs & /programs/:slug (Dynamic program dossiers)
 * - /gallery (Searchable 60-photo archive)
 * - /contribute (Dedicated M-Pesa Paybill & instant phone prompt page)
 * - /contact (Dedicated offices & correspondence page)
 */
export const HomePage: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const handledStateJumpRef = useRef(false);
  const scrollTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (scrollTimerRef.current !== null) {
        window.clearTimeout(scrollTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const state = location.state as { scrollTo?: string } | null;
    if (state?.scrollTo) {
      const targetId = state.scrollTo;
      handledStateJumpRef.current = true;
      navigate('/', { replace: true, state: null });

      if (scrollTimerRef.current !== null) {
        window.clearTimeout(scrollTimerRef.current);
      }
      scrollTimerRef.current = window.setTimeout(() => {
        const el = document.getElementById(targetId);
        if (el) {
          const top = el.getBoundingClientRect().top + window.scrollY - 56;
          window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
        }
      }, 70);
    } else if (handledStateJumpRef.current) {
      handledStateJumpRef.current = false;
    } else {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, [location.state, navigate]);

  return (
    <main>
      <HeroSection />
      <AboutSection />
      <ProgramsSection />
      <GalleryBentoSection />
      <LeadershipSection />
      <PartnersSection />

      {/* Compact Editorial Conversion Band -> Dedicated /contribute & /contact Pages */}
      <SectionFrame subtle crosshairs>
        <div className="grid grid-cols-1 divide-y divide-border md:grid-cols-2 md:divide-x md:divide-y-0">
          <div className="flex flex-col justify-between gap-6 px-5 py-10 sm:px-8 lg:py-12">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-brand-ink">
                Support Grassroots Impact
              </p>
              <h2 className="mt-2 font-serif text-[clamp(1.75rem,3vw,2.35rem)] font-normal leading-tight text-foreground">
                Contribute directly via <span className="italic">M-Pesa Paybill.</span>
              </h2>
              <p className="mt-2.5 max-w-[44ch] text-[14px] leading-relaxed text-muted-foreground">
                Back women&apos;s land rights, rural girls&apos; mentorship, and community tree
                nurseries with an instant mobile payment prompt or Paybill transfer.
              </p>
            </div>
            <div>
              <Link to="/contribute">
                <Button type="button" variant="primary" size="md">
                  <Smartphone className="h-4 w-4" />
                  <span>Go to Contribute page</span>
                  <ArrowUpRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
          </div>

          <div className="flex flex-col justify-between gap-6 px-5 py-10 sm:px-8 lg:py-12">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
                Partnerships &amp; Inquiries
              </p>
              <h2 className="mt-2 font-serif text-[clamp(1.75rem,3vw,2.35rem)] font-normal leading-tight text-foreground">
                Collaborate with <span className="italic">our team.</span>
              </h2>
              <p className="mt-2.5 max-w-[44ch] text-[14px] leading-relaxed text-muted-foreground">
                Reach our Kisumu or Nairobi offices for institutional partnerships, grants,
                research, or community legal support.
              </p>
            </div>
            <div>
              <Link to="/contact">
                <Button type="button" variant="outline" size="md">
                  <Mail className="h-4 w-4" />
                  <span>Open Contact page</span>
                  <ArrowUpRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </SectionFrame>
    </main>
  );
};
