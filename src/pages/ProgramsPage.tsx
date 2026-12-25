import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight, Maximize2 } from 'lucide-react';
import { PROGRAMS_DATA } from '../data/fidipaData';
import { useLightbox } from '../context/LightboxContext';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { MaskedReveal, ProgressiveImage } from '../components/ui/MotionPrimitives';
import { SectionFrame } from '../components/ui/SectionFrame';

const PROGRAM_TAB_LABELS: Record<string, string> = {
  'women-land-rights-food-security': 'Land Rights',
  'women-leadership-socio-economic': 'Leadership',
  'climate-justice-resilience': 'Climate',
  'widows-disability-agribusiness': 'Agribusiness',
  'women-prison-project': 'Justice',
  'grandmothers-ovc-project': 'Elderly Care',
  'youth-engagement': 'Youth',
  'school-mentorship-program': 'Mentorship',
};

export const ProgramsPage: React.FC = () => {
  const { openLightbox } = useLightbox();
  const location = useLocation();
  const navigate = useNavigate();
  const [activeSlug, setActiveSlug] = useState(PROGRAMS_DATA[0].slug);

  const handledStateJumpRef = useRef(false);
  const scrollTimerRef = useRef<number | null>(null);
  const settleTimerRef = useRef<number | null>(null);
  const scrollLockUntilRef = useRef(0);
  const tabBarRef = useRef<HTMLDivElement>(null);
  const tabBtnRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const syncActiveProgram = () => {
    const probe = window.scrollY + 170;
    let current = PROGRAMS_DATA[0].slug;
    for (const prog of PROGRAMS_DATA) {
      const el = document.getElementById(prog.slug);
      if (el) {
        const docTop = el.getBoundingClientRect().top + window.scrollY;
        if (probe >= docTop) current = prog.slug;
      }
    }
    if (
      document.documentElement.scrollHeight > window.innerHeight + 64 &&
      window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 24
    ) {
      current = PROGRAMS_DATA[PROGRAMS_DATA.length - 1].slug;
    }
    setActiveSlug(current);
  };

  useEffect(() => {
    return () => {
      if (scrollTimerRef.current !== null) window.clearTimeout(scrollTimerRef.current);
      if (settleTimerRef.current !== null) window.clearTimeout(settleTimerRef.current);
    };
  }, []);

  useEffect(() => {
    const state = location.state as { scrollTo?: string } | null;
    const targetSlug = state?.scrollTo || (location.hash ? location.hash.replace('#', '') : '');

    if (targetSlug) {
      setActiveSlug(targetSlug);
      scrollLockUntilRef.current = performance.now() + 950;
      if (state?.scrollTo) {
        handledStateJumpRef.current = true;
        // Clear history.state so reloading /#/programs starts cleanly at top
        navigate('/programs', { replace: true, state: null });
      }
      if (scrollTimerRef.current !== null) window.clearTimeout(scrollTimerRef.current);
      if (settleTimerRef.current !== null) window.clearTimeout(settleTimerRef.current);
      scrollTimerRef.current = window.setTimeout(() => {
        const el = document.getElementById(targetSlug);
        if (el) {
          const top = el.getBoundingClientRect().top + window.scrollY - 116;
          window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
        }
      }, 90);
      settleTimerRef.current = window.setTimeout(syncActiveProgram, 1020);
    } else if (handledStateJumpRef.current) {
      handledStateJumpRef.current = false;
    } else {
      setActiveSlug(PROGRAMS_DATA[0].slug);
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, [location.state, location.hash, navigate]);

  useEffect(() => {
    const onScroll = () => {
      if (performance.now() < scrollLockUntilRef.current) return;
      syncActiveProgram();
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Keep the active pill smoothly centered horizontally inside the sticky jump bar without affecting vertical scroll
  useEffect(() => {
    const bar = tabBarRef.current;
    const btn = tabBtnRefs.current[activeSlug];
    if (!bar || !btn) return;
    const targetLeft = btn.offsetLeft - bar.clientWidth / 2 + btn.clientWidth / 2;
    bar.scrollTo({ left: Math.max(0, targetLeft), behavior: 'smooth' });
  }, [activeSlug]);

  const jumpTo = (slug: string) => {
    setActiveSlug(slug);
    scrollLockUntilRef.current = performance.now() + 850;
    const el = document.getElementById(slug);
    if (el) {
      const top = el.getBoundingClientRect().top + window.scrollY - 116;
      window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
    }
    if (settleTimerRef.current !== null) window.clearTimeout(settleTimerRef.current);
    settleTimerRef.current = window.setTimeout(syncActiveProgram, 900);
  };

  return (
    <main>
      {/* Editorial Header */}
      <SectionFrame>
        <div className="border-b border-border px-5 py-3 sm:px-8">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.12em] text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Overview / Strategic Programs</span>
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-6 px-5 py-12 sm:px-8 lg:grid-cols-12 lg:items-end lg:py-16">
          <div className="lg:col-span-7">
            <MaskedReveal immediate>
              <h1 className="font-serif text-[clamp(2.5rem,5vw,4.25rem)] font-normal leading-[1] tracking-[-0.025em] text-foreground">
                Eight initiatives <span className="italic">advancing justice</span> &amp;
                self-reliance<span className="text-primary">.</span>
              </h1>
            </MaskedReveal>
          </div>
          <p className="text-[14.5px] leading-[1.7] text-muted-foreground lg:col-span-5">
            From women&apos;s land tenure and climate-resilient nurseries to prison reintegration
            and rural school mentorship, every initiative centers human dignity and grassroots
            ownership.
          </p>
        </div>
      </SectionFrame>

      {/* Sticky Hairline Single-Row Program Index Bar */}
      <div className="sticky top-14 z-40 border-b border-border bg-background/90 backdrop-blur-md">
        <div className="mx-auto max-w-[1200px] border-x border-border/80 px-4 py-2.5 sm:px-6">
          <div
            ref={tabBarRef}
            role="navigation"
            aria-label="Jump to program"
            className="no-scrollbar flex items-center gap-1.5 overflow-x-auto"
          >
            {PROGRAMS_DATA.map((prog) => {
              const active = activeSlug === prog.slug;
              return (
                <button
                  key={prog.slug}
                  ref={(el) => {
                    tabBtnRefs.current[prog.slug] = el;
                  }}
                  type="button"
                  onClick={() => jumpTo(prog.slug)}
                  aria-current={active ? 'true' : undefined}
                  className={`shrink-0 whitespace-nowrap rounded-md px-2.5 py-1.5 text-[12px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                    active
                      ? 'bg-[#017A14] text-white dark:bg-primary dark:text-[#041207]'
                      : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                  }`}
                >
                  {prog.num} · {PROGRAM_TAB_LABELS[prog.slug] || prog.category}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Hairline-Divided Program Dossiers */}
      {PROGRAMS_DATA.map((program) => {
        const colsClass =
          program.images.length === 2
            ? 'sm:grid-cols-2'
            : program.images.length >= 3
            ? 'sm:grid-cols-2 md:grid-cols-3'
            : 'grid-cols-1';

        return (
          <SectionFrame key={program.slug} id={program.slug} crosshairs>
            <div className="px-5 py-12 sm:px-8 lg:py-16">
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                <div className="lg:col-span-4">
                  <Badge variant="brand">
                    Program {program.num} · {program.category}
                  </Badge>
                  <h2 className="mt-3 text-[1.45rem] font-semibold leading-snug tracking-[-0.025em] text-foreground">
                    {program.title}
                  </h2>
                </div>

                <div className="lg:col-span-8">
                  <p className="text-[14.5px] leading-[1.78] text-muted-foreground">
                    {program.description}
                  </p>

                  {program.outcomes.length > 0 && (
                    <div className="mt-6">
                      <p className="mb-3 font-mono text-[11px] uppercase tracking-[0.12em] text-brand-ink">
                        Core Project Outcomes
                      </p>
                      <div className="grid grid-cols-1 divide-y divide-border rounded-lg border border-border sm:grid-cols-2 sm:divide-x">
                        {program.outcomes.map((out, oIdx) => (
                          <div key={out} className="flex items-start gap-3 p-4 text-[13.5px]">
                            <span className="font-mono text-xs font-semibold text-brand-ink">
                              0{oIdx + 1}
                            </span>
                            <span className="leading-relaxed text-foreground/90">{out}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Clean Documentary Photo Grid */}
              <div className={`mt-8 grid grid-cols-1 gap-4 ${colsClass}`}>
                {program.images.map((img, iIdx) => (
                  <figure
                    key={img.src}
                    onClick={() =>
                      openLightbox(
                        program.images.map((x) => ({
                          src: x.src,
                          caption: x.caption,
                          tag: `Program ${program.num} · ${program.category}`,
                        })),
                        iIdx
                      )
                    }
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        openLightbox(
                          program.images.map((x) => ({
                            src: x.src,
                            caption: x.caption,
                            tag: `Program ${program.num} · ${program.category}`,
                          })),
                          iIdx
                        );
                      }
                    }}
                    tabIndex={0}
                    role="button"
                    aria-label={`View ${img.caption}`}
                    className="group cursor-pointer overflow-hidden rounded-lg border border-border bg-background transition-colors hover:bg-muted/35"
                  >
                    <div className="relative aspect-[4/3] overflow-hidden bg-muted">
                      <ProgressiveImage
                        src={img.src}
                        alt={img.caption}
                        loading="lazy"
                        className="h-full w-full object-cover object-[center_20%] transition-transform duration-500 group-hover:scale-[1.03]"
                      />
                      <span className="absolute top-2.5 right-2.5 z-10 grid h-7 w-7 place-items-center rounded-md border border-border bg-background/90 text-foreground opacity-0 transition-opacity group-hover:opacity-100">
                        <Maximize2 className="h-3.5 w-3.5" />
                      </span>
                    </div>
                    <figcaption className="border-t border-border px-3.5 py-2.5 text-[12.5px] text-muted-foreground">
                      {img.caption}
                    </figcaption>
                  </figure>
                ))}
              </div>
            </div>
          </SectionFrame>
        );
      })}

      {/* Minimalist Bottom Partnership Band */}
      <SectionFrame subtle>
        <div className="flex flex-wrap items-center justify-between gap-6 px-5 py-14 sm:px-8">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-brand-ink">
              Collaborate With FIDIPA
            </p>
            <h2 className="mt-2 font-serif text-[clamp(1.8rem,3vw,2.5rem)] font-normal leading-tight text-foreground">
              Interested in supporting a <span className="italic">grassroots initiative?</span>
            </h2>
          </div>
          <Button
            type="button"
            variant="primary"
            size="lg"
            onClick={() => navigate('/', { state: { scrollTo: 'contact' } })}
          >
            <span>Connect with our secretariat</span>
            <ArrowUpRight className="h-4 w-4" />
          </Button>
        </div>
      </SectionFrame>
    </main>
  );
};
