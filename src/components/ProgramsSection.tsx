import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { PROGRAMS_DATA } from '../data/fidipaData';
import { Badge } from './ui/Badge';
import { Button } from './ui/Button';
import { MaskedReveal, ProgressiveImage } from './ui/MotionPrimitives';
import { SectionFrame } from './ui/SectionFrame';

export const ProgramsSection: React.FC = () => {
  const featured = PROGRAMS_DATA.slice(0, 3);
  const additional = PROGRAMS_DATA.slice(3);

  return (
    <SectionFrame id="programs" subtle crosshairs className="scroll-mt-14">
      {/* Compact Section Header */}
      <div className="flex flex-wrap items-end justify-between gap-6 border-b border-border px-5 py-10 sm:px-8 lg:py-12">
        <div className="max-w-[580px]">
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
            02 / Strategic Programs
          </p>
          <MaskedReveal>
            <h2 className="mt-2.5 font-serif text-[clamp(2rem,3.6vw,3rem)] font-normal leading-[1.06] tracking-[-0.02em] text-foreground">
              Eight initiatives built for <span className="italic">lasting self-reliance.</span>
            </h2>
          </MaskedReveal>
        </div>

        <Link to="/programs">
          <Button type="button" variant="outline" size="md">
            <span>Explore all {PROGRAMS_DATA.length} programs</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Button>
        </Link>
      </div>

      {/* 3 Flagship Program Cards — Each Opens Its Dynamic /programs/:slug Page */}
      <div className="grid grid-cols-1 divide-y divide-border bg-background md:grid-cols-3 md:divide-x md:divide-y-0">
        {featured.map((prog) => (
          <Link
            key={prog.slug}
            to={`/programs/${prog.slug}`}
            className="group flex flex-col justify-between p-5 transition-colors hover:bg-muted/35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring sm:p-6"
          >
            <div>
              <div className="relative aspect-[16/10] w-full overflow-hidden rounded-md border border-border bg-muted">
                <ProgressiveImage
                  src={prog.cover}
                  alt={prog.title}
                  loading="lazy"
                  className="h-full w-full object-cover object-[center_20%] transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                />
              </div>

              <div className="mt-4 flex items-center justify-between gap-2">
                <Badge variant="brand">
                  {prog.num} · {prog.category}
                </Badge>
                <ArrowUpRight className="h-4 w-4 text-muted-foreground transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-brand-ink" />
              </div>

              <h3 className="mt-3 text-[1.08rem] font-semibold leading-snug tracking-[-0.015em] text-foreground group-hover:text-brand-ink">
                {prog.shortTitle}
              </h3>

              <p className="mt-2 line-clamp-3 text-[13.5px] leading-[1.68] text-muted-foreground">
                {prog.excerpt}
              </p>
            </div>

            <p className="mt-4 inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.1em] text-brand-ink">
              <span>Read initiative</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </p>
          </Link>
        ))}
      </div>

      {/* Compact Horizontal Index for Initiatives 04–08 -> Direct Dynamic Pages */}
      <div className="border-t border-border bg-muted/30 px-5 py-5 sm:px-8">
        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-1 font-mono text-[10.5px] uppercase tracking-[0.12em] text-muted-foreground">
            More initiatives:
          </span>
          {additional.map((prog) => (
            <Link
              key={prog.slug}
              to={`/programs/${prog.slug}`}
              className="inline-flex items-center gap-1.5 rounded-md border border-border bg-background px-3 py-1.5 text-[12.5px] font-medium text-foreground/90 transition-colors hover:border-primary/50 hover:text-brand-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <span className="font-mono text-[11px] text-muted-foreground">{prog.num}</span>
              <span>{prog.shortTitle}</span>
              <ArrowUpRight className="h-3 w-3 text-muted-foreground" />
            </Link>
          ))}
        </div>
      </div>
    </SectionFrame>
  );
};
