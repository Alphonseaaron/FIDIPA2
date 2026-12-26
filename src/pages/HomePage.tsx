import React, { useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { HeroSection } from '../components/HeroSection';
import { AboutSection } from '../components/AboutSection';
import { ProgramsSection } from '../components/ProgramsSection';
import { GalleryBentoSection } from '../components/GalleryBentoSection';
import { LeadershipSection } from '../components/LeadershipSection';
import { PartnersSection } from '../components/PartnersSection';
import { SupportSection } from '../components/SupportSection';
import { ContactSection } from '../components/ContactSection';

/**
 * Narrative Nonprofit Storytelling Order (backed by UX conversion research):
 * 1. Hero (Visual-first documentary slideshow + monumental headline + impact strip)
 * 2. About (The Why: heritage, vision, mission & core values)
 * 3. Programs (How we act: interactive 8-program index & dossier sheet)
 * 4. Field Archive (Human proof: real community photography immediately after programs)
 * 5. Leadership (Stewardship: scannable horizontal leadership rail)
 * 6. Partners (Institutional social proof right before giving)
 * 7. Support (Direct M-Pesa Paybill & Safaricom STK Push contribution)
 * 8. Contact (Frictionless direct correspondence to fidipakenya@gmail.com)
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
      // Erase history.state immediately so refreshing the browser never repeats the jump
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
      <SupportSection />
      <ContactSection />
    </main>
  );
};
