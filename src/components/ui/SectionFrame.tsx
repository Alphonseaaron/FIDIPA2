import React from 'react';

interface SectionFrameProps {
  id?: string;
  children: React.ReactNode;
  className?: string;
  subtle?: boolean;
  crosshairs?: boolean;
}

/**
 * Vercel / shadcn architectural hairline container.
 * Aligns every band to continuous vertical 1px structural rails with optional
 * architectural corner crosshairs.
 */
export const SectionFrame: React.FC<SectionFrameProps> = ({
  id,
  children,
  className = '',
  subtle = false,
  crosshairs = false,
}) => (
  <section
    id={id}
    className={`border-b border-border ${subtle ? 'bg-muted/45' : 'bg-background'} ${className}`}
  >
    <div className="relative mx-auto max-w-[1200px] border-x border-border/80">
      {crosshairs && (
        <>
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-[9px] -left-[5px] hidden select-none font-mono text-[13px] leading-none text-muted-foreground/55 sm:block"
          >
            +
          </span>
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -top-[9px] -right-[5px] hidden select-none font-mono text-[13px] leading-none text-muted-foreground/55 sm:block"
          >
            +
          </span>
        </>
      )}
      {children}
    </div>
  </section>
);
