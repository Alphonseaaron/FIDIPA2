import React, { useLayoutEffect, useRef, useState } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';

export const EDITORIAL_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

/**
 * Masked editorial text/block reveal (Awwwards / Framer signature).
 * Adds bottom breathing padding (pb-1.5 -mb-1.5) so tall italic serif descenders
 * never clip, and supports immediate mount animation for page <h1> titles.
 */
export const MaskedReveal: React.FC<{
  children: React.ReactNode;
  delay?: number;
  immediate?: boolean;
  className?: string;
}> = ({ children, delay = 0, immediate = false, className = '' }) => {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <div className={`overflow-hidden pb-1.5 -mb-1.5 ${className}`}>
      <motion.div
        initial={{ y: 16, opacity: 0 }}
        {...(immediate
          ? { animate: { y: 0, opacity: 1 } }
          : {
              whileInView: { y: 0, opacity: 1 },
              viewport: { once: true, amount: 0.01 },
            })}
        transition={{ duration: 0.55, delay, ease: EDITORIAL_EASE }}
      >
        {children}
      </motion.div>
    </div>
  );
};

/**
 * Progressive blur-up image with subtle skeleton shimmer while decoding.
 * Checks imgRef.current.complete synchronously on mount/src change so cached or
 * re-filtered images appear immediately without ever sticking at opacity-0.
 */
export const ProgressiveImage: React.FC<
  React.ImgHTMLAttributes<HTMLImageElement> & {
    wrapperClassName?: string;
  }
> = ({ className = '', wrapperClassName = '', onLoad, onError, src, ...props }) => {
  const imgRef = useRef<HTMLImageElement>(null);
  const [loaded, setLoaded] = useState(false);

  useLayoutEffect(() => {
    const el = imgRef.current;
    if (el && el.complete && el.naturalWidth > 0) {
      setLoaded(true);
    } else {
      setLoaded(false);
    }
  }, [src]);

  return (
    <div className={`relative h-full w-full overflow-hidden bg-muted ${wrapperClassName}`}>
      {!loaded && <div aria-hidden="true" className="skeleton-shimmer absolute inset-0" />}
      <img
        ref={imgRef}
        src={src}
        {...props}
        onLoad={(e) => {
          setLoaded(true);
          onLoad?.(e);
        }}
        onError={(e) => {
          setLoaded(true);
          onError?.(e);
        }}
        className={`${className} transition-[opacity,filter,transform] duration-300 ease-out ${
          loaded ? 'opacity-100 blur-0' : 'opacity-0 blur-[4px] scale-[1.01]'
        }`}
      />
    </div>
  );
};

/**
 * Subtle hardware-accelerated scroll parallax frame for documentary imagery.
 * Automatically disables when the user prefers reduced motion.
 */
export const ParallaxFrame: React.FC<{
  children: React.ReactNode;
  offset?: number;
  className?: string;
}> = ({ children, offset = 24, className = '' }) => {
  const ref = useRef<HTMLDivElement>(null);
  const prefersReduced = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });

  const y = useTransform(scrollYProgress, [0, 1], [-offset, offset]);

  return (
    <div ref={ref} className={`relative overflow-hidden ${className}`}>
      <motion.div
        style={prefersReduced ? undefined : { y }}
        className="h-[112%] w-full -mt-[6%] will-change-transform"
      >
        {children}
      </motion.div>
    </div>
  );
};

/**
 * Quiet hairline accent rule that draws left-to-right on scroll reveal.
 */
export const HairlineDraw: React.FC<{ className?: string }> = ({ className = '' }) => {
  const prefersReduced = useReducedMotion();

  return (
    <motion.div
      aria-hidden="true"
      initial={prefersReduced ? false : { scaleX: 0 }}
      whileInView={{ scaleX: 1 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.65, ease: EDITORIAL_EASE }}
      className={`h-px w-full origin-left bg-border ${className}`}
    />
  );
};
