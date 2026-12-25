import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Maximize2 } from 'lucide-react';
import { FULL_GALLERY_PHOTOS, HOMEPAGE_BENTO_GALLERY } from '../data/fidipaData';
import { useLightbox } from '../context/LightboxContext';
import { Button } from './ui/Button';
import { MaskedReveal, ParallaxFrame, ProgressiveImage } from './ui/MotionPrimitives';
import { SectionFrame } from './ui/SectionFrame';

export const GalleryBentoSection: React.FC = () => {
  const { openLightbox } = useLightbox();
  const curated = HOMEPAGE_BENTO_GALLERY.slice(0, 6);

  const lightboxPayload = curated.map((item) => ({
    src: item.src,
    caption: item.title,
    tag: item.tag,
  }));

  return (
    <SectionFrame id="gallery" crosshairs className="scroll-mt-14">
      {/* Editorial Header */}
      <div className="flex flex-wrap items-end justify-between gap-6 border-b border-border px-5 py-12 sm:px-8 lg:py-16">
        <div className="max-w-[560px]">
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground">
            03 / Field Archive
          </p>
          <MaskedReveal>
            <h2 className="mt-3 font-serif text-[clamp(2.1rem,3.8vw,3.2rem)] font-normal leading-[1.06] tracking-[-0.02em] text-foreground">
              Documentary moments from <span className="italic">across Kenya.</span>
            </h2>
          </MaskedReveal>
          <p className="mt-3 text-[14.5px] leading-[1.7] text-muted-foreground">
            Unscripted photography from land-rights dialogues, women&apos;s leadership circles,
            youth creative workshops, and community tree nurseries.
          </p>
        </div>

        <Link to="/gallery">
          <Button type="button" variant="outline" size="md">
            <span>Browse all {FULL_GALLERY_PHOTOS.length} photographs</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </Button>
        </Link>
      </div>

      {/* Kinfolk-style Museum Grid with Subtle Scroll Parallax + Progressive Blur-Up Loading */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 [&>*]:border-b [&>*]:border-border sm:[&>*]:border-r">
        {curated.map((item, idx) => {
          const spanClass =
            idx === 0
              ? 'lg:col-span-7'
              : idx === 1
              ? 'lg:col-span-5'
              : idx === 2
              ? 'lg:col-span-4'
              : idx === 3
              ? 'lg:col-span-4'
              : idx === 4
              ? 'lg:col-span-4'
              : 'lg:col-span-12';

          const aspectClass =
            idx === 0
              ? 'aspect-[16/10]'
              : idx === 1
              ? 'aspect-[16/10] lg:aspect-[16/14.4]'
              : idx === 5
              ? 'aspect-[16/9] lg:aspect-[21/7]'
              : 'aspect-[4/3]';

          const parallaxDepth = idx === 0 || idx === 5 ? 24 : 16;

          return (
            <figure
              key={item.src}
              onClick={() => openLightbox(lightboxPayload, idx)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  openLightbox(lightboxPayload, idx);
                }
              }}
              tabIndex={0}
              role="button"
              aria-label={`View ${item.title}`}
              className={`group flex cursor-pointer flex-col bg-background p-4 transition-colors hover:bg-muted/35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring sm:p-5 ${spanClass}`}
            >
              <div className={`relative w-full overflow-hidden rounded-md border border-border bg-muted ${aspectClass}`}>
                <ParallaxFrame offset={parallaxDepth} className="h-full w-full">
                  <ProgressiveImage
                    src={item.src}
                    alt={item.title}
                    loading="lazy"
                    className="h-full w-full object-cover object-[center_20%] transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                  />
                </ParallaxFrame>
                <span
                  aria-hidden="true"
                  className="absolute top-2.5 right-2.5 z-10 grid h-7 w-7 place-items-center rounded-md border border-border bg-background/90 text-foreground opacity-0 backdrop-blur-sm transition-opacity duration-200 group-hover:opacity-100"
                >
                  <Maximize2 className="h-3.5 w-3.5" />
                </span>
              </div>

              <figcaption className="mt-3 flex items-baseline justify-between gap-3">
                <span className="text-[13.5px] font-medium text-foreground">{item.title}</span>
                <span className="shrink-0 font-mono text-[10.5px] uppercase tracking-[0.1em] text-muted-foreground">
                  {item.tag}
                </span>
              </figcaption>
            </figure>
          );
        })}
      </div>
    </SectionFrame>
  );
};
