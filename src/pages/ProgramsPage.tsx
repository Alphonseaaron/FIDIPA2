import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowUpRight, Smartphone } from 'lucide-react';
import { PROGRAMS_DATA } from '../data/fidipaData';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { MaskedReveal, ProgressiveImage } from '../components/ui/MotionPrimitives';
import { SectionFrame } from '../components/ui/SectionFrame';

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

const CATEGORY_FILTERS = [
  { id: 'all', label: 'All Initiatives (8)' },
  { id: 'women', label: 'Women & Land' },
  { id: 'climate', label: 'Climate & Farming' },
  { id: 'youth', label: 'Youth & Schools' },
  { id: 'care', label: 'Justice & Care' },
] as const;

type FilterId = (typeof CATEGORY_FILTERS)[number]['id'];

const PROGRAM_GROUP: Record<string, FilterId> = {
  'women-land-rights-food-security': 'women',
  'women-leadership-socio-economic': 'women',
  'climate-justice-resilience': 'climate',
  'widows-disability-agribusiness': 'climate',
  'women-prison-project': 'care',
  'grandmothers-ovc-project': 'care',
  'youth-engagement': 'youth',
  'school-mentorship-program': 'youth',
};

export const ProgramsPage: React.FC = () => {
  const [filter, setFilter] = useState<FilterId>('all');

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const visiblePrograms =
    filter === 'all' ? PROGRAMS_DATA : PROGRAMS_DATA.filter((p) => PROGRAM_GROUP[p.slug] === filter);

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
            and rural school mentorship — open any initiative to explore its full story, outcomes,
            and field photography.
          </p>
        </div>
      </SectionFrame>

      {/* Sticky Category Filter Bar */}
      <div className="sticky top-14 z-40 border-b border-border bg-background/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-3 border-x border-border/80 px-4 py-2.5 sm:px-6">
          <div
            role="tablist"
            aria-label="Filter programs by focus area"
            className="no-scrollbar inline-flex max-w-full items-center gap-1 overflow-x-auto rounded-lg border border-border bg-muted p-1"
          >
            {CATEGORY_FILTERS.map((item) => {
              const active = filter === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFilter(item.id)}
                  className={`shrink-0 whitespace-nowrap rounded-md border px-3 py-1.5 text-[12px] font-medium transition-colors ${
                    active
                      ? 'border-border/80 bg-background text-foreground'
                      : 'border-transparent text-muted-foreground hover:text-foreground'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>

          <span className="hidden shrink-0 font-mono text-[11px] uppercase tracking-[0.12em] text-muted-foreground sm:inline">
            {visiblePrograms.length} {visiblePrograms.length === 1 ? 'initiative' : 'initiatives'}
          </span>
        </div>
      </div>

      {/* Crisp 2-Column Editorial Program Index Cards -> Dynamic /programs/:slug Pages */}
      <SectionFrame crosshairs>
        <div className="grid grid-cols-1 bg-background md:grid-cols-2 [&>*]:border-b [&>*]:border-border md:[&>*]:border-r">
          {visiblePrograms.map((program) => {
            const causeId = PROGRAM_TO_CAUSE[program.slug] || 'general';
            return (
              <article
                key={program.slug}
                className="group flex flex-col justify-between p-5 transition-colors hover:bg-muted/30 sm:p-7"
              >
                <div>
                  <Link
                    to={`/programs/${program.slug}`}
                    className="block overflow-hidden rounded-lg border border-border bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <div className="aspect-[16/10] w-full overflow-hidden">
                      <ProgressiveImage
                        src={program.cover}
                        alt={program.title}
                        loading="lazy"
                        className="h-full w-full object-cover object-[center_20%] transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                      />
                    </div>
                  </Link>

                  <div className="mt-5 flex items-center justify-between gap-2">
                    <Badge variant="brand">
                      Program {program.num} · {program.category}
                    </Badge>
                    <span className="font-mono text-[11px] text-muted-foreground">
                      {program.images.length} photos
                    </span>
                  </div>

                  <Link
                    to={`/programs/${program.slug}`}
                    className="mt-3 block focus-visible:outline-none"
                  >
                    <h2 className="text-[1.3rem] font-semibold leading-snug tracking-[-0.02em] text-foreground transition-colors group-hover:text-brand-ink">
                      {program.title}
                    </h2>
                  </Link>

                  <p className="mt-2.5 text-[14px] leading-[1.72] text-muted-foreground">
                    {program.excerpt}
                  </p>
                </div>

                <div className="mt-6 flex flex-wrap items-center gap-2.5 border-t border-border pt-4">
                  <Link to={`/programs/${program.slug}`}>
                    <Button type="button" variant="primary" size="sm">
                      <span>Read full dossier</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </Button>
                  </Link>
                  <Link to="/contribute" state={{ causeId }}>
                    <Button type="button" variant="outline" size="sm">
                      <Smartphone className="h-3.5 w-3.5" />
                      <span>Support</span>
                    </Button>
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </SectionFrame>

      {/* Bottom Partnership Band */}
      <SectionFrame subtle>
        <div className="flex flex-wrap items-center justify-between gap-6 px-5 py-12 sm:px-8">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-brand-ink">
              Collaborate With FIDIPA
            </p>
            <h2 className="mt-2 font-serif text-[clamp(1.75rem,3vw,2.4rem)] font-normal leading-tight text-foreground">
              Interested in supporting a <span className="italic">grassroots initiative?</span>
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <Link to="/contribute">
              <Button type="button" variant="primary" size="md">
                <Smartphone className="h-4 w-4" />
                <span>Contribute via M-Pesa</span>
              </Button>
            </Link>
            <Link to="/contact">
              <Button type="button" variant="outline" size="md">
                <span>Contact our team</span>
                <ArrowUpRight className="h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>
      </SectionFrame>
    </main>
  );
};
