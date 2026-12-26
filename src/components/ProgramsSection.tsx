import React, { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Maximize2, Smartphone } from 'lucide-react';
import { PROGRAMS_DATA, ProgramItem } from '../data/fidipaData';
import { useLightbox } from '../context/LightboxContext';
import { useContribute } from '../context/ContributeContext';
import { Badge } from './ui/Badge';
import { Button } from './ui/Button';
import { MaskedReveal, ProgressiveImage } from './ui/MotionPrimitives';
import { SectionFrame } from './ui/SectionFrame';
import { Sheet } from './ui/Sheet';

const PROGRAM_TO_CAUSE: Record<string, string> = {
  'women-land-rights-food-security': 'land',
  'women-leadership-socio-economic': 'leadership',
  'climate-justice-resilience': 'climate',
  'widows-disability-agribusiness': 'wwd',
  'women-prison-project': 'wwd',
  'grandmothers-ovc-project': 'wwd',
  'youth-engagement': 'youth',
  'school-mentorship-program': 'youth',
};

export const ProgramsSection: React.FC = () => {
  const { openLightbox } = useLightbox();
  const { openContribute } = useContribute();
  const [selectedIdx, setSelectedIdx] = useState(0);
  const [sheetProgram, setSheetProgram] = useState<ProgramItem | null>(null);
  const rowRefs = useRef<(HTMLDivElement | null)[]>([]);

  const activeProgram = PROGRAMS_DATA[selectedIdx];

  return (
    <SectionFrame id="programs" subtle crosshairs>
      {/* Section Header */}
      <div className="flex flex-wrap items-end justify-between gap-6 border-b border-border px-5 py-12 sm:px-8 lg:py-16">
        <div className="max-w-[600px]">
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
            02 / Strategic Programs
          </p>
          <MaskedReveal>
            <h2 className="mt-3 font-serif text-[clamp(2.1rem,3.8vw,3.2rem)] font-normal leading-[1.06] tracking-[-0.02em] text-foreground">
              Eight initiatives built for <span className="italic">lasting self-reliance.</span>
            </h2>
          </MaskedReveal>
          <p className="mt-3 text-[14.5px] leading-[1.7] text-muted-foreground">
            Rather than short-term dependency, FIDIPA equips rights-holders, women leaders, youth,
            and rural farmers to lead systemic transformation. Select any initiative below to
            preview or inspect its full dossier.
          </p>
        </div>

        <Link to="/programs">
          <Button type="button" variant="outline" size="md">
            <span>View all dossiers</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Button>
        </Link>
      </div>

      {/* Awwwards Interactive 8-Program Editorial Index + Live Preview Split */}
      <div className="grid grid-cols-1 divide-y divide-border lg:grid-cols-12 lg:divide-x lg:divide-y-0">
        {/* Left: Interactive Keyboard-Accessible Hairline Index of All 8 Programs */}
        <div
          role="listbox"
          aria-label="FIDIPA Strategic Programs"
          className="divide-y divide-border bg-background lg:col-span-7"
        >
          {PROGRAMS_DATA.map((prog, idx) => {
            const isSelected = idx === selectedIdx;
            return (
              <div
                key={prog.slug}
                ref={(el) => {
                  rowRefs.current[idx] = el;
                }}
                role="option"
                aria-selected={isSelected}
                tabIndex={0}
                onMouseEnter={() => setSelectedIdx(idx)}
                onFocus={() => setSelectedIdx(idx)}
                onClick={() => setSelectedIdx(idx)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSelectedIdx(idx);
                    setSheetProgram(prog);
                  } else if (e.key === 'ArrowDown') {
                    e.preventDefault();
                    const nextIdx = (idx + 1) % PROGRAMS_DATA.length;
                    setSelectedIdx(nextIdx);
                    rowRefs.current[nextIdx]?.focus();
                  } else if (e.key === 'ArrowUp') {
                    e.preventDefault();
                    const prevIdx = (idx - 1 + PROGRAMS_DATA.length) % PROGRAMS_DATA.length;
                    setSelectedIdx(prevIdx);
                    rowRefs.current[prevIdx]?.focus();
                  } else if (e.key === 'Home') {
                    e.preventDefault();
                    setSelectedIdx(0);
                    rowRefs.current[0]?.focus();
                  } else if (e.key === 'End') {
                    e.preventDefault();
                    const lastIdx = PROGRAMS_DATA.length - 1;
                    setSelectedIdx(lastIdx);
                    rowRefs.current[lastIdx]?.focus();
                  }
                }}
                className={`group relative flex cursor-pointer items-center justify-between gap-3 px-5 py-4 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring sm:gap-4 sm:px-8 sm:py-5 ${
                  isSelected ? 'bg-muted/70' : 'hover:bg-muted/40'
                }`}
              >
                {/* Crisp 2.5px FIDIPA Brand-Green Active Left Rule */}
                <span
                  aria-hidden="true"
                  className={`pointer-events-none absolute top-0 bottom-0 left-0 w-[2.5px] bg-primary transition-opacity duration-200 ${
                    isSelected ? 'opacity-100' : 'opacity-0'
                  }`}
                />

                <div className="flex min-w-0 items-baseline gap-3.5 sm:gap-4">
                  <span
                    className={`shrink-0 font-mono text-xs ${
                      isSelected ? 'font-semibold text-brand-ink' : 'text-muted-foreground'
                    }`}
                  >
                    {prog.num}
                  </span>
                  <div className="min-w-0">
                    <h3
                      className={`text-[14.5px] leading-snug tracking-[-0.01em] transition-colors sm:text-[15px] ${
                        isSelected
                          ? 'font-semibold text-foreground'
                          : 'font-medium text-foreground/85 group-hover:text-foreground'
                      }`}
                    >
                      {prog.shortTitle}
                    </h3>
                    <p className="mt-0.5 font-mono text-[11px] uppercase tracking-[0.08em] text-muted-foreground">
                      {prog.category}
                    </p>
                  </div>
                </div>

                <Button
                  type="button"
                  variant={isSelected ? 'outline' : 'ghost'}
                  size="sm"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedIdx(idx);
                    setSheetProgram(prog);
                  }}
                  className="shrink-0"
                >
                  <span>Inspect</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Button>
              </div>
            );
          })}
        </div>

        {/* Right: Live Documentary Preview Frame */}
        <div className="flex flex-col justify-between bg-background p-5 sm:p-8 lg:col-span-5">
          <div>
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-lg border border-border bg-muted">
              <AnimatePresence initial={false}>
                <motion.img
                  key={activeProgram.cover}
                  src={activeProgram.cover}
                  alt={activeProgram.title}
                  initial={{ opacity: 0, scale: 1.02 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                  className="absolute inset-0 h-full w-full object-cover object-[center_18%]"
                />
              </AnimatePresence>
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={activeProgram.slug}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.22 }}
                className="mt-5"
              >
                <div className="flex items-center justify-between gap-2">
                  <Badge variant="brand">
                    Program {activeProgram.num} · {activeProgram.category}
                  </Badge>
                  <span className="font-mono text-[11px] text-muted-foreground">
                    {activeProgram.images.length} photos
                  </span>
                </div>

                <h3 className="mt-3 text-[1.2rem] font-semibold leading-snug tracking-[-0.02em] text-foreground">
                  {activeProgram.title}
                </h3>

                <p className="mt-2.5 text-[13.5px] leading-[1.7] text-muted-foreground">
                  {activeProgram.excerpt}
                </p>
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-2.5 border-t border-border pt-5">
            <Button
              type="button"
              variant="primary"
              size="md"
              onClick={() => setSheetProgram(activeProgram)}
            >
              <span>Read dossier</span>
              <ArrowUpRight className="h-4 w-4" />
            </Button>
            <Link to="/programs" state={{ scrollTo: activeProgram.slug }}>
              <Button type="button" variant="outline" size="md">
                <span>Open full page</span>
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* shadcn Slide-Over Program Detail Sheet */}
      <Sheet
        open={sheetProgram !== null}
        onClose={() => setSheetProgram(null)}
        title={sheetProgram?.title || ''}
        subtitle={sheetProgram ? `Program ${sheetProgram.num} · ${sheetProgram.category}` : undefined}
      >
        {sheetProgram && (
          <div className="space-y-6">
            <p className="text-[14.5px] leading-[1.78] text-muted-foreground">
              {sheetProgram.description}
            </p>

            {sheetProgram.outcomes.length > 0 && (
              <div className="space-y-2.5 border-t border-border pt-5">
                <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-brand-ink">
                  Core Project Outcomes
                </p>
                <div className="divide-y divide-border rounded-lg border border-border">
                  {sheetProgram.outcomes.map((outcome, i) => (
                    <div key={outcome} className="flex items-start gap-3 p-3.5 text-[13.5px]">
                      <span className="font-mono text-xs font-semibold text-brand-ink">
                        0{i + 1}
                      </span>
                      <span className="leading-relaxed text-foreground/90">{outcome}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="space-y-3 border-t border-border pt-5">
              <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-muted-foreground">
                Field Documentation ({sheetProgram.images.length})
              </p>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {sheetProgram.images.map((img, iIdx) => (
                  <figure
                    key={img.src}
                    onClick={() =>
                      openLightbox(
                        sheetProgram.images.map((x) => ({
                          src: x.src,
                          caption: x.caption,
                          tag: `${sheetProgram.num} · ${sheetProgram.category}`,
                        })),
                        iIdx
                      )
                    }
                    className="group cursor-pointer overflow-hidden rounded-lg border border-border bg-muted"
                  >
                    <div className="relative aspect-[4/3] overflow-hidden">
                      <ProgressiveImage
                        src={img.src}
                        alt={img.caption}
                        className="h-full w-full object-cover object-[center_20%] transition-transform duration-500 group-hover:scale-105"
                      />
                      <span className="absolute top-2 right-2 z-10 grid h-7 w-7 place-items-center rounded-md bg-background/85 text-foreground opacity-0 transition-opacity group-hover:opacity-100">
                        <Maximize2 className="h-3.5 w-3.5" />
                      </span>
                    </div>
                    <figcaption className="border-t border-border bg-background px-3 py-2 text-[12px] text-muted-foreground">
                      {img.caption}
                    </figcaption>
                  </figure>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2.5 border-t border-border pt-5 sm:grid-cols-2">
              <Button
                type="button"
                variant="primary"
                size="md"
                className="w-full"
                onClick={() => {
                  const targetCause = PROGRAM_TO_CAUSE[sheetProgram.slug] || 'general';
                  setSheetProgram(null);
                  openContribute(targetCause);
                }}
              >
                <Smartphone className="h-4 w-4" />
                <span>Support via M-Pesa</span>
              </Button>
              <Link
                to="/programs"
                state={{ scrollTo: sheetProgram.slug }}
                onClick={() => setSheetProgram(null)}
              >
                <Button type="button" variant="outline" size="md" className="w-full">
                  <span>Full Programs page</span>
                  <ArrowUpRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
          </div>
        )}
      </Sheet>
    </SectionFrame>
  );
};
