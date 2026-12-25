import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, LayoutGrid, Rows3 } from 'lucide-react';
import { TEAM_MEMBERS, TeamMember } from '../data/fidipaData';
import { Button } from './ui/Button';
import { EDITORIAL_EASE, MaskedReveal, ProgressiveImage } from './ui/MotionPrimitives';
import { SectionFrame } from './ui/SectionFrame';

type FilterTab = 'all' | 'board' | 'management';

const LeaderCard: React.FC<{ member: TeamMember; railMode: boolean }> = ({ member, railMode }) => (
  <article
    className={`group flex flex-col justify-between gap-5 bg-background p-6 transition-colors hover:bg-muted/45 sm:p-7 ${
      railMode
        ? 'w-[285px] shrink-0 snap-start rounded-lg border border-border sm:w-[325px]'
        : 'border-b border-border sm:border-r'
    }`}
  >
    <div className="flex items-start justify-between gap-4">
      <div className="flex items-center gap-3.5">
        {member.photoUrl ? (
          <div className="h-12 w-12 shrink-0 overflow-hidden rounded-full border border-border bg-muted">
            <ProgressiveImage
              src={member.photoUrl}
              alt={`Portrait of ${member.name}, ${member.role}`}
              loading="lazy"
              className="h-full w-full object-cover object-top grayscale-[15%] transition duration-300 group-hover:grayscale-0"
            />
          </div>
        ) : (
          <div
            aria-hidden="true"
            className="grid h-12 w-12 shrink-0 place-items-center rounded-full border border-border bg-muted font-serif text-lg italic text-foreground"
          >
            {member.initials}
          </div>
        )}

        <div>
          <h3 className="text-[15px] font-semibold leading-tight tracking-[-0.015em] text-foreground">
            {member.name}
          </h3>
          <p className="mt-1 text-[13px] font-medium text-brand-ink">{member.role}</p>
        </div>
      </div>

      <span className="shrink-0 font-mono text-[10px] uppercase tracking-[0.1em] text-muted-foreground">
        {member.tier === 'board' ? 'Board' : 'Mgmt'}
      </span>
    </div>

    <p className="border-t border-border/70 pt-3.5 text-[12.5px] leading-relaxed text-muted-foreground">
      {member.credential}
    </p>
  </article>
);

export const LeadershipSection: React.FC = () => {
  const [filter, setFilter] = useState<FilterTab>('all');
  const [viewMode, setViewMode] = useState<'rail' | 'grid'>('rail');
  const railRef = useRef<HTMLDivElement>(null);

  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(true);
  const [scrollProgress, setScrollProgress] = useState(0);

  const visibleMembers =
    filter === 'all' ? TEAM_MEMBERS : TEAM_MEMBERS.filter((m) => m.tier === filter);

  const tabs: { id: FilterTab; label: string; shortLabel?: string }[] = [
    { id: 'all', label: 'All (10)' },
    { id: 'board', label: 'Board of Directors (7)', shortLabel: 'Board (7)' },
    { id: 'management', label: 'Management (3)' },
  ];

  const syncRailMetrics = useCallback(() => {
    const el = railRef.current;
    if (!el) return;
    const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
    const left = el.scrollLeft;
    setCanPrev(left > 6);
    setCanNext(maxScroll > 6 && left < maxScroll - 6);
    setScrollProgress(maxScroll > 0 ? Math.min(100, (left / maxScroll) * 100) : 100);
  }, []);

  useEffect(() => {
    const el = railRef.current;
    if (!el || viewMode !== 'rail') return;
    el.scrollTo({ left: 0, behavior: 'auto' });
    const t = window.setTimeout(syncRailMetrics, 50);
    window.addEventListener('resize', syncRailMetrics, { passive: true });
    return () => {
      window.clearTimeout(t);
      window.removeEventListener('resize', syncRailMetrics);
    };
  }, [filter, viewMode, syncRailMetrics]);

  const scrollRail = (direction: -1 | 1) => {
    const el = railRef.current;
    if (!el) return;
    const step = Math.max(300, Math.round(el.clientWidth * 0.72));
    el.scrollBy({ left: direction * step, behavior: 'smooth' });
  };

  return (
    <SectionFrame id="team" subtle crosshairs className="scroll-mt-14">
      {/* Header + shadcn Segmented Tabs + Horizontal Controls */}
      <div className="flex flex-wrap items-end justify-between gap-6 border-b border-border px-5 py-12 sm:px-8 lg:py-16">
        <div className="max-w-[540px]">
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
            04 / Governance &amp; Stewardship
          </p>
          <MaskedReveal>
            <h2 className="mt-3 font-serif text-[clamp(2.1rem,3.8vw,3.2rem)] font-normal leading-[1.06] tracking-[-0.02em] text-foreground">
              Guided by Kenyan <span className="italic">scholars &amp; advocates.</span>
            </h2>
          </MaskedReveal>
          <p className="mt-3 text-[14.5px] leading-[1.7] text-muted-foreground">
            Our Board of Directors and Management Committee uphold institutional governance,
            accountability, and grassroots strategy.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Authentic shadcn Segmented Control — crisp single row on all viewports */}
          <div
            role="tablist"
            aria-label="Filter leadership"
            className="no-scrollbar inline-flex max-w-full items-center gap-0.5 overflow-x-auto rounded-lg border border-border bg-background p-1"
          >
            {tabs.map((tab) => {
              const active = filter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFilter(tab.id)}
                  className={`shrink-0 whitespace-nowrap rounded-md border px-2.5 py-1.5 text-[12px] font-medium transition-colors sm:px-3 sm:text-[12.5px] ${
                    active
                      ? 'border-border/80 bg-muted/85 text-foreground'
                      : 'border-transparent text-muted-foreground hover:text-foreground'
                  }`}
                >
                  {tab.shortLabel ? (
                    <>
                      <span className="sm:hidden">{tab.shortLabel}</span>
                      <span className="hidden sm:inline">{tab.label}</span>
                    </>
                  ) : (
                    tab.label
                  )}
                </button>
              );
            })}
          </div>

          {/* Rail / Grid Toggle + Desktop Scroll Arrows */}
          <div className="flex items-center gap-1.5">
            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={() => setViewMode((v) => (v === 'rail' ? 'grid' : 'rail'))}
              aria-label={viewMode === 'rail' ? 'Expand all leaders in grid' : 'Switch to horizontal rail'}
              title={viewMode === 'rail' ? 'Show all as grid' : 'Switch to horizontal scroll rail'}
              className="h-9 w-9"
            >
              {viewMode === 'rail' ? (
                <LayoutGrid className="h-4 w-4" />
              ) : (
                <Rows3 className="h-4 w-4" />
              )}
            </Button>

            {viewMode === 'rail' && (
              <div className="hidden items-center gap-1.5 sm:flex">
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  disabled={!canPrev}
                  onClick={() => scrollRail(-1)}
                  aria-label="Scroll leadership left"
                  className="h-9 w-9"
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  disabled={!canNext}
                  onClick={() => scrollRail(1)}
                  aria-label="Scroll leadership right"
                  className="h-9 w-9"
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Horizontal Peek Rail (Default) or Expandable Hairline Grid */}
      {viewMode === 'rail' ? (
        <div className="bg-background py-8 sm:py-10">
          <div
            ref={railRef}
            onScroll={syncRailMetrics}
            onKeyDown={(e) => {
              if (e.key === 'ArrowRight') {
                e.preventDefault();
                scrollRail(1);
              } else if (e.key === 'ArrowLeft') {
                e.preventDefault();
                scrollRail(-1);
              }
            }}
            tabIndex={0}
            role="region"
            aria-label="Leadership horizontal carousel — use left and right arrows or swipe to browse"
            className="no-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-5 px-5 pb-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring sm:scroll-px-8 sm:px-8"
          >
            {visibleMembers.map((member) => (
              <LeaderCard key={member.name} member={member} railMode />
            ))}
          </div>

          {/* Dynamic Hairline Scroll Progress Bar + Orientation Hint */}
          <div className="mt-6 flex items-center justify-between gap-6 px-5 sm:px-8">
            <div className="h-[2px] flex-1 overflow-hidden rounded-full bg-border/70">
              <motion.div
                animate={{ width: `${Math.max(18, scrollProgress)}%` }}
                transition={{ duration: 0.25, ease: EDITORIAL_EASE }}
                className="h-full bg-primary"
              />
            </div>
            <span className="shrink-0 font-mono text-[11px] uppercase tracking-[0.1em] text-muted-foreground">
              {visibleMembers.length} leaders · Swipe or use arrows
            </span>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 bg-background sm:grid-cols-2 lg:grid-cols-3">
          {visibleMembers.map((member) => (
            <LeaderCard key={member.name} member={member} railMode={false} />
          ))}
        </div>
      )}
    </SectionFrame>
  );
};
