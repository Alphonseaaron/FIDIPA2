import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Maximize2, Search, X } from 'lucide-react';
import {
  FULL_GALLERY_PHOTOS,
  GALLERY_CATEGORY_LABELS,
  GalleryCategory,
} from '../data/fidipaData';
import { useLightbox } from '../context/LightboxContext';
import { Button } from '../components/ui/Button';
import { MaskedReveal, ProgressiveImage } from '../components/ui/MotionPrimitives';
import { SectionFrame } from '../components/ui/SectionFrame';

const CATEGORIES: GalleryCategory[] = ['all', 'land', 'leadership', 'youth', 'climate', 'community'];

export const GalleryPage: React.FC = () => {
  const { openLightbox } = useLightbox();
  const [category, setCategory] = useState<GalleryCategory>('all');
  const [query, setQuery] = useState('');

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return FULL_GALLERY_PHOTOS.filter((p) => {
      const catMatch = category === 'all' || p.cat === category;
      if (!catMatch) return false;
      if (!q) return true;
      const catLabel = GALLERY_CATEGORY_LABELS[p.cat].toLowerCase();
      return p.title.toLowerCase().includes(q) || catLabel.includes(q);
    });
  }, [category, query]);

  const lightboxPayload = useMemo(
    () =>
      filtered.map((item) => ({
        src: item.src,
        caption: item.title,
        tag: GALLERY_CATEGORY_LABELS[item.cat],
      })),
    [filtered]
  );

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
            <span>Overview / Field Archive</span>
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-6 px-5 py-12 sm:px-8 lg:grid-cols-12 lg:items-end lg:py-16">
          <div className="lg:col-span-7">
            <MaskedReveal immediate>
              <h1 className="font-serif text-[clamp(2.5rem,5vw,4.25rem)] font-normal leading-[1] tracking-[-0.025em] text-foreground">
                Stories from the <span className="italic">frontlines of change</span>
                <span className="text-primary">.</span>
              </h1>
            </MaskedReveal>
          </div>
          <p className="text-[14.5px] leading-[1.7] text-muted-foreground lg:col-span-5">
            A documentary archive of FIDIPA&apos;s community workshops, women&apos;s land rights
            advocacy, youth mentorship, and climate resilience across Kenya. Filter by theme or
            search by location and event.
          </p>
        </div>
      </SectionFrame>

      {/* Sticky shadcn Segmented Filter + Search Bar */}
      <div className="sticky top-14 z-40 border-b border-border bg-background/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-3 border-x border-border/80 px-4 py-2.5 sm:px-6">
          <div
            role="tablist"
            aria-label="Filter gallery by theme"
            className="no-scrollbar inline-flex max-w-full items-center gap-1 overflow-x-auto rounded-lg border border-border bg-muted p-1"
          >
            {CATEGORIES.map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setCategory(cat)}
                  className={`shrink-0 whitespace-nowrap rounded-md border px-3 py-1.5 text-[12px] font-medium transition-colors ${
                    active
                      ? 'border-border/80 bg-background text-foreground'
                      : 'border-transparent text-muted-foreground hover:text-foreground'
                  }`}
                >
                  {GALLERY_CATEGORY_LABELS[cat]}
                </button>
              );
            })}
          </div>

          <div className="flex w-full items-center gap-3 sm:w-auto">
            <div className="relative flex-1 sm:w-60">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground"
              />
              <input
                type="text"
                role="searchbox"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                aria-label="Search field photographs"
                placeholder="Search Kisumu, Kwale…"
                className="h-9 w-full rounded-md border border-input bg-background pl-8 pr-8 text-[12.5px] text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Clear search"
                  className="absolute top-1/2 right-2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <span className="shrink-0 font-mono text-[11px] uppercase tracking-[0.12em] text-muted-foreground">
              {filtered.length} {filtered.length === 1 ? 'photo' : 'photos'}
            </span>
          </div>
        </div>
      </div>

      {/* Hairline Museum Grid or Helpful Empty State */}
      <SectionFrame>
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-20 text-center">
            <p className="text-[15px] font-medium text-foreground">
              No photographs match “{query}”
            </p>
            <p className="mt-1.5 text-[13.5px] text-muted-foreground">
              Try a broader location or theme, or reset filters to view all {FULL_GALLERY_PHOTOS.length}{' '}
              field photographs.
            </p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="mt-5"
              onClick={() => {
                setCategory('all');
                setQuery('');
              }}
            >
              Reset filters
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 [&>*]:border-b [&>*]:border-border sm:[&>*]:border-r">
            {filtered.map((photo, idx) => (
              <figure
                key={photo.src}
                onClick={() => openLightbox(lightboxPayload, idx)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    openLightbox(lightboxPayload, idx);
                  }
                }}
                tabIndex={0}
                role="button"
                aria-label={`View ${photo.title}`}
                className="group flex cursor-pointer flex-col bg-background p-4 transition-colors hover:bg-muted/35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden rounded-md border border-border bg-muted">
                  <ProgressiveImage
                    src={photo.src}
                    alt={photo.title}
                    loading="lazy"
                    className="h-full w-full object-cover object-[center_20%] transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                  />
                  <span
                    aria-hidden="true"
                    className="absolute top-2.5 right-2.5 z-10 grid h-7 w-7 place-items-center rounded-md border border-border bg-background/90 text-foreground opacity-0 transition-opacity group-hover:opacity-100"
                  >
                    <Maximize2 className="h-3.5 w-3.5" />
                  </span>
                </div>

                <figcaption className="mt-3 flex items-baseline justify-between gap-3">
                  <span className="truncate text-[13px] font-medium text-foreground">
                    {photo.title}
                  </span>
                  <span className="shrink-0 font-mono text-[10px] uppercase tracking-[0.08em] text-muted-foreground">
                    {GALLERY_CATEGORY_LABELS[photo.cat]}
                  </span>
                </figcaption>
              </figure>
            ))}
          </div>
        )}
      </SectionFrame>
    </main>
  );
};
