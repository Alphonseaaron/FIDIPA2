import React, { useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, ArrowUpRight, Maximize2, Smartphone } from 'lucide-react';
import { PROGRAMS_DATA } from '../data/fidipaData';
import { useLightbox } from '../context/LightboxContext';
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

const PROGRAM_TO_TOPIC: Record<string, string> = {
  'women-land-rights-food-security': "Women's Land Rights & Food Security",
  'climate-justice-resilience': 'Climate Justice & Livelihoods',
  'youth-engagement': 'Youth & School Mentorship',
  'school-mentorship-program': 'Youth & School Mentorship',
};

export const ProgramDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { openLightbox } = useLightbox();

  const programIndex = PROGRAMS_DATA.findIndex((p) => p.slug === slug);
  const program = programIndex >= 0 ? PROGRAMS_DATA[programIndex] : null;

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [slug]);

  // Graceful 404 state for unknown program URLs
  if (!program) {
    return (
      <main>
        <SectionFrame>
          <div className="flex flex-col items-center justify-center px-5 py-24 text-center sm:px-8">
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-brand-ink">
              Program Not Found
            </p>
            <h1 className="mt-3 font-serif text-[clamp(2rem,4vw,3.2rem)] font-normal text-foreground">
              We couldn&apos;t find that initiative.
            </h1>
            <p className="mt-2.5 max-w-md text-[14.5px] leading-relaxed text-muted-foreground">
              The program link may have moved or been mistyped. Explore all eight active FIDIPA
              initiatives below.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-2.5">
              <Link to="/programs">
                <Button type="button" variant="primary" size="md">
                  <span>View all 8 programs</span>
                  <ArrowUpRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link to="/">
                <Button type="button" variant="outline" size="md">
                  <span>Return to Overview</span>
                </Button>
              </Link>
            </div>
          </div>
        </SectionFrame>
      </main>
    );
  }

  const prevProgram =
    PROGRAMS_DATA[(programIndex - 1 + PROGRAMS_DATA.length) % PROGRAMS_DATA.length];
  const nextProgram = PROGRAMS_DATA[(programIndex + 1) % PROGRAMS_DATA.length];
  const causeId = PROGRAM_TO_CAUSE[program.slug] || 'general';
  const contactTopic = PROGRAM_TO_TOPIC[program.slug] || 'Strategic Partnership & Grants';

  const lightboxPayload = program.images.map((x) => ({
    src: x.src,
    caption: x.caption,
    tag: `Program ${program.num} · ${program.category}`,
  }));

  const colsClass =
    program.images.length === 2
      ? 'sm:grid-cols-2'
      : program.images.length >= 3
      ? 'sm:grid-cols-2 md:grid-cols-3'
      : 'grid-cols-1';

  return (
    <main>
      {/* Breadcrumb + Program Header */}
      <SectionFrame>
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-5 py-3 sm:px-8">
          <Link
            to="/programs"
            className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-[0.12em] text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Programs / Initiative {program.num}</span>
          </Link>
          <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-muted-foreground">
            {program.num} of 0{PROGRAMS_DATA.length}
          </span>
        </div>

        <div className="grid grid-cols-1 gap-8 px-5 py-12 sm:px-8 lg:grid-cols-12 lg:items-end lg:py-16">
          <div className="lg:col-span-8">
            <Badge variant="brand">
              Program {program.num} · {program.category}
            </Badge>
            <MaskedReveal immediate className="mt-4">
              <h1 className="font-serif text-[clamp(2.25rem,4.5vw,3.75rem)] font-normal leading-[1.03] tracking-[-0.025em] text-foreground">
                {program.title}
                <span className="text-primary">.</span>
              </h1>
            </MaskedReveal>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 lg:col-span-4 lg:justify-end">
            <Button
              type="button"
              variant="primary"
              size="md"
              onClick={() => navigate('/contribute', { state: { causeId } })}
            >
              <Smartphone className="h-4 w-4" />
              <span>Support this program</span>
            </Button>
            <Button
              type="button"
              variant="outline"
              size="md"
              onClick={() => navigate('/contact', { state: { topic: contactTopic } })}
            >
              <span>Partner with us</span>
              <ArrowUpRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </SectionFrame>

      {/* Narrative, Outcomes & Documentary Gallery */}
      <SectionFrame crosshairs>
        <div className="grid grid-cols-1 divide-y divide-border lg:grid-cols-12 lg:divide-x lg:divide-y-0">
          <div className="px-5 py-10 sm:px-8 lg:col-span-5 lg:py-12">
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-brand-ink">
              Overview
            </p>
            <p className="mt-3 text-[15px] leading-[1.8] text-foreground/90">
              {program.description}
            </p>

            {program.outcomes.length > 0 && (
              <div className="mt-8">
                <p className="mb-3 font-mono text-[11px] uppercase tracking-[0.12em] text-brand-ink">
                  Core Project Outcomes
                </p>
                <div className="divide-y divide-border rounded-lg border border-border">
                  {program.outcomes.map((out, oIdx) => (
                    <div key={out} className="flex items-start gap-3 p-3.5 text-[13.5px]">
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

          <div className="px-5 py-10 sm:px-8 lg:col-span-7 lg:py-12">
            <div className="flex items-baseline justify-between gap-3">
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
                Field Documentation
              </p>
              <span className="font-mono text-[11px] text-muted-foreground">
                {program.images.length} {program.images.length === 1 ? 'photo' : 'photos'} · Click to expand
              </span>
            </div>

            <div className={`mt-4 grid grid-cols-1 gap-4 ${colsClass}`}>
              {program.images.map((img, iIdx) => (
                <figure
                  key={img.src}
                  onClick={() => openLightbox(lightboxPayload, iIdx)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      openLightbox(lightboxPayload, iIdx);
                    }
                  }}
                  tabIndex={0}
                  role="button"
                  aria-label={`View ${img.caption}`}
                  className="group cursor-pointer overflow-hidden rounded-lg border border-border bg-background transition-colors hover:bg-muted/35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <div className="relative aspect-[4/3] overflow-hidden bg-muted">
                    <ProgressiveImage
                      src={img.src}
                      alt={img.caption}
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
        </div>
      </SectionFrame>

      {/* Previous / Next Program Switcher */}
      <SectionFrame subtle>
        <div className="grid grid-cols-1 divide-y divide-border sm:grid-cols-2 sm:divide-x sm:divide-y-0">
          <Link
            to={`/programs/${prevProgram.slug}`}
            className="group flex items-center justify-between gap-4 px-5 py-7 transition-colors hover:bg-background sm:px-8"
          >
            <div>
              <p className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-muted-foreground">
                Previous · {prevProgram.num}
              </p>
              <p className="mt-1 text-[15px] font-medium text-foreground group-hover:text-brand-ink">
                {prevProgram.shortTitle}
              </p>
            </div>
            <ArrowLeft className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:-translate-x-1 group-hover:text-foreground" />
          </Link>

          <Link
            to={`/programs/${nextProgram.slug}`}
            className="group flex items-center justify-between gap-4 px-5 py-7 text-right transition-colors hover:bg-background sm:px-8"
          >
            <ArrowRight className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-foreground" />
            <div className="ml-auto">
              <p className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-muted-foreground">
                Next · {nextProgram.num}
              </p>
              <p className="mt-1 text-[15px] font-medium text-foreground group-hover:text-brand-ink">
                {nextProgram.shortTitle}
              </p>
            </div>
          </Link>
        </div>
      </SectionFrame>
    </main>
  );
};
