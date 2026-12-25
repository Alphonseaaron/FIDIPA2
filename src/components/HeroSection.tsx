import React, { useEffect, useRef, useState } from 'react';
import {
  AnimatePresence,
  motion,
  useInView,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'framer-motion';
import {
  ArrowRight,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Pause,
  Play,
} from 'lucide-react';
import { HERO_SLIDES, IMPACT_METRICS } from '../data/fidipaData';
import { useLightbox } from '../context/LightboxContext';
import { Button } from './ui/Button';
import { EDITORIAL_EASE } from './ui/MotionPrimitives';
import { SectionFrame } from './ui/SectionFrame';

const SLIDE_MS = 6000;

const MetricNumber: React.FC<{ value: number; suffix: string }> = ({ value, suffix }) => {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const prefersReduced = useReducedMotion();
  const [display, setDisplay] = useState(value);

  useEffect(() => {
    if (!inView || prefersReduced) return;
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / 950);
      const eased = 1 - Math.pow(1 - p, 3);
      setDisplay(Math.round(value * eased));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, value, prefersReduced]);

  return (
    <div
      ref={ref}
      className="font-serif text-[clamp(2.4rem,4vw,3.35rem)] leading-none tracking-[-0.02em] text-foreground tabular-nums"
    >
      {display}
      {suffix && <span className="text-primary">{suffix}</span>}
    </div>
  );
};

export const HeroSection: React.FC = () => {
  const { openLightbox } = useLightbox();
  const stageRef = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();

  const [active, setActive] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [userPaused, setUserPaused] = useState(false);
  const [imgLoaded, setImgLoaded] = useState(false);

  const isPaused = hovered || userPaused;

  // Scroll-linked documentary parallax depth on the opening slideshow
  const { scrollYProgress } = useScroll({
    target: stageRef,
    offset: ['start start', 'end start'],
  });
  const imageParallaxY = useTransform(scrollYProgress, [0, 1], ['0%', '14%']);
  const imageScale = useTransform(scrollYProgress, [0, 1], [1.02, 1.09]);

  // Preload all 5 hero documentary photographs for instant zero-flash crossfade
  useEffect(() => {
    HERO_SLIDES.forEach((s) => {
      const preload = new Image();
      preload.src = s.src;
    });
  }, []);

  useEffect(() => {
    if (isPaused) return;
    const id = window.setInterval(() => {
      setActive((prev) => (prev + 1) % HERO_SLIDES.length);
    }, SLIDE_MS);
    return () => window.clearInterval(id);
  }, [isPaused, active]);

  const slide = HERO_SLIDES[active];

  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      const top = el.getBoundingClientRect().top + window.scrollY - 56;
      window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
    }
  };

  return (
    <SectionFrame id="home">
      {/* Top Architectural Metadata Rail */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-5 py-2.5 font-mono text-[11px] uppercase tracking-[0.12em] text-muted-foreground sm:px-8">
        <span className="inline-flex items-center gap-2">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-60" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-primary" />
          </span>
          <span>Registered National NGO · Kenya</span>
        </span>
        <span>Kisumu &amp; Nairobi · Est. 2007</span>
      </div>

      {/* 1. VISUAL-FIRST DOCUMENTARY SLIDESHOW (Immediate Emotional Connection) */}
      <div
        ref={stageRef}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        role="region"
        aria-roledescription="carousel"
        aria-label="FIDIPA Documentary Highlights"
        className="border-b border-border"
      >
        <div className="relative h-[clamp(290px,49vh,470px)] w-full overflow-hidden bg-muted">
          {!imgLoaded && <div aria-hidden="true" className="skeleton-shimmer absolute inset-0" />}

          <motion.div
            style={prefersReduced ? undefined : { y: imageParallaxY, scale: imageScale }}
            className="relative h-full w-full will-change-transform"
          >
            <AnimatePresence initial={false}>
              <motion.img
                key={slide.src}
                src={slide.src}
                alt={slide.alt}
                onLoad={() => setImgLoaded(true)}
                initial={{ opacity: 0, scale: 1.03 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.75, ease: EDITORIAL_EASE }}
                className="absolute inset-0 h-full w-full object-cover object-[center_20%]"
              />
            </AnimatePresence>
          </motion.div>

          {/* Subtle bottom-left vignette exclusively for crisp field tag contrast */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/55 via-black/15 to-transparent"
          />

          <div className="pointer-events-none absolute bottom-3.5 left-5 right-5 flex items-end justify-between gap-4 sm:left-8 sm:right-8">
            <AnimatePresence mode="wait">
              <motion.div
                key={slide.tag}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.25 }}
                className="inline-flex items-center gap-2 rounded-md border border-white/15 bg-black/55 px-2.5 py-1 font-mono text-[10.5px] uppercase tracking-[0.12em] text-white/95 backdrop-blur-md"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-[#47df60]" />
                <span>{slide.tag}</span>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* Dedicated Hairline Caption, Progress & Accessible Controls Rail */}
        <div className="relative border-t border-border bg-muted/40">
          <div className="absolute top-0 left-0 right-0 h-[2px] bg-border/40">
            <motion.div
              key={`${active}-${isPaused}`}
              initial={{ width: '0%' }}
              animate={{ width: isPaused ? '45%' : '100%' }}
              transition={{ duration: isPaused ? 0.2 : SLIDE_MS / 1000, ease: 'linear' }}
              className="h-full bg-primary"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3 sm:px-8">
            <div className="flex min-w-0 items-center gap-3.5">
              <span className="shrink-0 font-mono text-[11px] font-medium tracking-[0.12em] text-muted-foreground">
                {String(active + 1).padStart(2, '0')} / {String(HERO_SLIDES.length).padStart(2, '0')}
              </span>
              <span className="h-4 w-px bg-border" aria-hidden="true" />
              <AnimatePresence mode="wait">
                <motion.p
                  key={slide.title}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.22 }}
                  className="truncate text-[13.5px] font-medium text-foreground"
                >
                  {slide.title}
                  <span className="hidden font-normal text-muted-foreground md:inline">
                    {' '}
                    — {slide.sub}
                  </span>
                </motion.p>
              </AnimatePresence>
            </div>

            <div className="flex shrink-0 items-center gap-1.5">
              <div className="mr-1.5 hidden items-center gap-1.5 md:flex">
                {HERO_SLIDES.map((s, idx) => (
                  <button
                    key={s.src}
                    type="button"
                    onClick={() => setActive(idx)}
                    aria-label={`View highlight ${idx + 1}`}
                    className={`h-1.5 rounded-full transition-all duration-200 ${
                      idx === active ? 'w-5 bg-primary' : 'w-1.5 bg-border hover:bg-muted-foreground'
                    }`}
                  />
                ))}
              </div>

              <Button
                type="button"
                variant="outline"
                size="icon"
                onClick={() => setUserPaused((v) => !v)}
                aria-label={userPaused ? 'Resume slideshow' : 'Pause slideshow'}
                title={userPaused ? 'Resume slideshow' : 'Pause slideshow'}
                className="h-8 w-8"
              >
                {userPaused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
              </Button>
              <Button
                type="button"
                variant="outline"
                size="icon"
                onClick={() => setActive((p) => (p - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)}
                aria-label="Previous highlight"
                className="h-8 w-8"
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <Button
                type="button"
                variant="outline"
                size="icon"
                onClick={() => setActive((p) => (p + 1) % HERO_SLIDES.length)}
                aria-label="Next highlight"
                className="h-8 w-8"
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
              <Button
                type="button"
                variant="outline"
                size="icon"
                onClick={() =>
                  openLightbox(
                    HERO_SLIDES.map((s) => ({ src: s.src, caption: s.title, tag: s.tag })),
                    active
                  )
                }
                aria-label="Expand photograph"
                className="h-8 w-8"
              >
                <Maximize2 className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* 2. MONUMENTAL EDITORIAL HEADLINE + DUAL PATHWAY CTAS (Framed Immediately Below) */}
      <div className="grid grid-cols-1 gap-7 px-5 py-9 sm:px-8 lg:grid-cols-12 lg:items-end lg:gap-10 lg:py-11">
        <div className="overflow-hidden pb-1.5 -mb-1.5 lg:col-span-8">
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: EDITORIAL_EASE }}
            className="font-serif text-[clamp(2.5rem,5vw,4.45rem)] font-normal leading-[0.98] tracking-[-0.025em] text-foreground"
          >
            A holistic, peaceful, and democratic society{' '}
            <span className="italic">with justice for all</span>
            <span className="text-primary">.</span>
          </motion.h1>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.1, ease: EDITORIAL_EASE }}
          className="flex flex-col gap-4 lg:col-span-4"
        >
          <p className="text-[14px] leading-[1.68] text-muted-foreground">
            <span className="font-medium text-foreground">
              Friendly Integrated Development Initiative in Poverty Alleviation
            </span>{' '}
            advances women&apos;s land rights, inclusive leadership, youth mentorship, and climate
            resilience across Kenya.
          </p>

          <div className="flex flex-wrap items-center gap-2.5">
            <Button type="button" variant="primary" size="md" onClick={() => scrollTo('programs')}>
              <span>Explore programs</span>
              <ArrowUpRight className="h-4 w-4" />
            </Button>
            <Button type="button" variant="outline" size="md" onClick={() => scrollTo('contact')}>
              <span>Get in touch</span>
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </motion.div>
      </div>

      {/* 3. SEAMLESS 4-COLUMN ARCHITECTURAL IMPACT STRIP */}
      <div className="grid grid-cols-2 divide-x divide-y divide-border border-t border-border md:grid-cols-4 md:divide-y-0">
        {IMPACT_METRICS.map((metric, idx) => (
          <motion.div
            key={metric.label}
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.45, delay: idx * 0.05, ease: EDITORIAL_EASE }}
            className="px-5 py-6 sm:px-8 sm:py-8"
          >
            <MetricNumber value={metric.value} suffix={metric.suffix} />
            <p className="mt-2 text-[13.5px] font-medium text-foreground">{metric.label}</p>
            <p className="mt-0.5 font-mono text-[10.5px] uppercase tracking-[0.08em] text-muted-foreground">
              {metric.sub}
            </p>
          </motion.div>
        ))}
      </div>
    </SectionFrame>
  );
};
