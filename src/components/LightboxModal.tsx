import React, { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { useLightbox } from '../context/LightboxContext';
import { lockBodyScroll, unlockBodyScroll } from '../lib/scrollLock';

export const LightboxModal: React.FC = () => {
  const { isOpen, items, index, closeLightbox, prevImage, nextImage } = useLightbox();
  const closeRef = useRef<HTMLButtonElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    previousFocusRef.current = document.activeElement as HTMLElement | null;
    lockBodyScroll();

    const focusTimer = window.setTimeout(() => closeRef.current?.focus(), 40);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopImmediatePropagation();
        closeLightbox();
      }
      if (e.key === 'ArrowLeft') prevImage();
      if (e.key === 'ArrowRight') nextImage();
    };
    // Capture phase ensures Lightbox consumes Escape before any underlying Sheet
    window.addEventListener('keydown', onKey, true);
    return () => {
      window.clearTimeout(focusTimer);
      unlockBodyScroll();
      window.removeEventListener('keydown', onKey, true);
      previousFocusRef.current?.focus?.();
    };
  }, [isOpen, closeLightbox, prevImage, nextImage]);

  const current = items[index];

  return (
    <AnimatePresence>
      {isOpen && current && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Photograph viewer"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={closeLightbox}
          className="fixed inset-0 z-[130] flex flex-col items-center justify-center bg-[#09090b]/92 p-4 backdrop-blur-md sm:p-8"
        >
          <button
            ref={closeRef}
            type="button"
            onClick={closeLightbox}
            aria-label="Close photograph viewer"
            className="fixed top-5 right-5 z-[140] grid h-10 w-10 place-items-center rounded-md border border-white/15 bg-[#18181b] text-white transition-colors hover:bg-[#27272a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <X className="h-4 w-4" />
          </button>

          {items.length > 1 && (
            <>
              <button
                type="button"
                disabled={index === 0}
                onClick={(e) => {
                  e.stopPropagation();
                  prevImage();
                }}
                aria-label="Previous photograph"
                className="fixed left-4 top-1/2 z-[140] grid h-11 w-11 -translate-y-1/2 place-items-center rounded-md border border-white/15 bg-[#18181b] text-white transition-colors hover:bg-[#27272a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:cursor-not-allowed disabled:opacity-30 sm:left-6"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                disabled={index === items.length - 1}
                onClick={(e) => {
                  e.stopPropagation();
                  nextImage();
                }}
                aria-label="Next photograph"
                className="fixed right-4 top-1/2 z-[140] grid h-11 w-11 -translate-y-1/2 place-items-center rounded-md border border-white/15 bg-[#18181b] text-white transition-colors hover:bg-[#27272a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:cursor-not-allowed disabled:opacity-30 sm:right-6"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </>
          )}

          <div
            onClick={(e) => e.stopPropagation()}
            className="flex w-full max-w-[1040px] flex-col items-center"
          >
            <AnimatePresence mode="wait">
              <motion.img
                key={current.src}
                src={current.src}
                alt={current.caption}
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="max-h-[76vh] w-auto max-w-full rounded-lg border border-white/15 object-contain"
              />
            </AnimatePresence>

            <div className="mt-4 flex w-full items-baseline justify-between gap-4 border-t border-white/10 pt-3 text-zinc-100">
              <div>
                {current.tag && (
                  <p className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-[#47df60]">
                    {current.tag}
                  </p>
                )}
                <p className="mt-0.5 text-[14px] font-medium">{current.caption}</p>
              </div>
              {items.length > 1 && (
                <span className="shrink-0 font-mono text-xs text-zinc-400">
                  {String(index + 1).padStart(2, '0')} / {String(items.length).padStart(2, '0')}
                </span>
              )}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
