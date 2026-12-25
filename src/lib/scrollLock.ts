/**
 * Reference-counted body scroll lock so nested overlays (e.g. Sheet + Lightbox)
 * never leak `overflow: hidden` when dismissed sequentially or together.
 */
let lockCount = 0;

export const lockBodyScroll = (): void => {
  lockCount += 1;
  if (lockCount === 1) {
    document.body.style.overflow = 'hidden';
  }
};

export const unlockBodyScroll = (): void => {
  lockCount = Math.max(0, lockCount - 1);
  if (lockCount === 0) {
    document.body.style.overflow = '';
  }
};
