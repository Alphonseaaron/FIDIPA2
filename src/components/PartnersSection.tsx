import React, { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { PARTNERS_DATA } from '../data/fidipaData';
import { Button } from './ui/Button';
import { MaskedReveal } from './ui/MotionPrimitives';
import { SectionFrame } from './ui/SectionFrame';

export const PartnersSection: React.FC = () => {
  const trackRef = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();

  const [userPaused, setUserPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);

  const isPaused = Boolean(prefersReduced) || userPaused || hovered || focused;

  // Duplicate partner items once to create a seamless infinite horizontal slideshow loop
  const slides = [...PARTNERS_DATA, ...PARTNERS_DATA];

  useEffect(() => {
    const el = trackRef.current;
    if (!el || isPaused) return;

    let rafId = 0;
    let lastTs = performance.now();
    // Gentle editorial glide speed (~36px/sec)
    const speedPxPerSec = 36;

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;

      const halfWidth = el.scrollWidth / 2;
      if (halfWidth > 0) {
        el.scrollLeft += speedPxPerSec * dt;
        if (el.scrollLeft >= halfWidth) {
          el.scrollLeft -= halfWidth;
        }
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isPaused]);

  const stepTrack = (direction: -1 | 1) => {
    const el = trackRef.current;
    if (!el) return;
    const halfWidth = el.scrollWidth / 2;
    const step = 310;

    if (direction === -1 && el.scrollLeft < step && halfWidth > 0) {
      el.scrollLeft += halfWidth;
    } else if (direction === 1 && el.scrollLeft + step >= halfWidth && halfWidth > 0) {
      el.scrollLeft -= halfWidth;
    }
    el.scrollBy({ left: direction * step, behavior: 'smooth' });
  };

  return (
    <SectionFrame id="partners" crosshairs className="scroll-mt-14">
      {/* Header + Auto-Slideshow Controls */}
      <div className="flex flex-wrap items-end justify-between gap-6 border-b border-border px-5 py-10 sm:px-8 lg:py-12">
        <div className="max-w-[580px]">
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
            05 / Strategic Alliances
          </p>
          <MaskedReveal>
            <h2 className="mt-2.5 font-serif text-[clamp(2rem,3.5vw,3rem)] font-normal leading-[1.06] tracking-[-0.02em] text-foreground">
              Trusted by national &amp; <span className="italic">global partners.</span>
            </h2>
          </MaskedReveal>
        </div>

        <div className="flex items-center gap-1.5">
          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={() => setUserPaused((v) => !v)}
            aria-label={userPaused ? 'Resume partner slideshow' : 'Pause partner slideshow'}
            title={userPaused ? 'Resume partner slideshow' : 'Pause partner slideshow'}
            className="h-9 w-9"
          >
            {userPaused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
          </Button>
          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={() => stepTrack(-1)}
            aria-label="Previous partners"
            className="h-9 w-9"
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button
            type="button"
            variant="outline"
            size="icon"
            onClick={() => stepTrack(1)}
            aria-label="Next partners"
            className="h-9 w-9"
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Seamless Auto-Sliding Horizontal Partner Showcase */}
      <div
        className="relative bg-background py-8 sm:py-9"
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
      >
        <div
          ref={trackRef}
          role="region"
          aria-roledescription="carousel"
          aria-label="FIDIPA Strategic Partners"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'ArrowRight') {
              e.preventDefault();
              stepTrack(1);
            } else if (e.key === 'ArrowLeft') {
              e.preventDefault();
              stepTrack(-1);
            }
          }}
          className="no-scrollbar flex gap-4 overflow-x-auto px-5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring sm:px-8"
        >
          {slides.map((partner, idx) => {
            const isClone = idx >= PARTNERS_DATA.length;
            return (
              <article
                key={`${partner.code}-${idx}`}
                aria-hidden={isClone ? true : undefined}
                className="group flex w-[265px] shrink-0 flex-col justify-between gap-5 rounded-lg border border-border bg-background p-5 transition-colors hover:border-primary/45 hover:bg-muted/40 sm:w-[295px] sm:p-6"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[11px] text-muted-foreground">
                    {partner.code}
                  </span>
                  <span className="h-1.5 w-1.5 rounded-full bg-border transition-colors duration-200 group-hover:bg-primary" />
                </div>
                <div>
                  <h3 className="text-[15px] font-semibold leading-snug tracking-[-0.015em] text-foreground">
                    {partner.name}
                  </h3>
                  <p className="mt-1.5 font-mono text-[10.5px] uppercase tracking-[0.08em] text-muted-foreground">
                    {partner.domain}
                  </p>
                </div>
              </article>
            );
          })}
        </div>

        <div className="mt-5 flex items-center justify-between gap-4 px-5 sm:px-8">
          <span className="font-mono text-[11px] uppercase tracking-[0.1em] text-muted-foreground">
            {PARTNERS_DATA.length} Institutional Allies · Hover or pause to inspect
          </span>
          <span className="hidden font-mono text-[11px] uppercase tracking-[0.1em] text-brand-ink sm:inline">
            {isPaused ? 'Paused' : 'Auto-sliding'}
          </span>
        </div>
      </div>
    </SectionFrame>
  );
};
