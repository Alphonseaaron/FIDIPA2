import React, { createContext, useCallback, useContext, useState } from 'react';

export interface LightboxItem {
  src: string;
  caption: string;
  tag?: string;
}

interface LightboxContextValue {
  isOpen: boolean;
  items: LightboxItem[];
  index: number;
  openLightbox: (items: LightboxItem[], startIndex?: number) => void;
  closeLightbox: () => void;
  prevImage: () => void;
  nextImage: () => void;
  goToImage: (idx: number) => void;
}

const LightboxContext = createContext<LightboxContextValue>({
  isOpen: false,
  items: [],
  index: 0,
  openLightbox: () => {},
  closeLightbox: () => {},
  prevImage: () => {},
  nextImage: () => {},
  goToImage: () => {},
});

export const LightboxProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [items, setItems] = useState<LightboxItem[]>([]);
  const [index, setIndex] = useState(0);

  const openLightbox = useCallback((nextItems: LightboxItem[], startIndex = 0) => {
    setItems(nextItems);
    setIndex(Math.max(0, Math.min(startIndex, nextItems.length - 1)));
    setIsOpen(true);
  }, []);

  const closeLightbox = useCallback(() => setIsOpen(false), []);

  const prevImage = useCallback(() => {
    setIndex((i) => Math.max(0, i - 1));
  }, []);

  const nextImage = useCallback(() => {
    setIndex((i) => Math.min(items.length - 1, i + 1));
  }, [items.length]);

  const goToImage = useCallback(
    (idx: number) => {
      setIndex(Math.max(0, Math.min(idx, items.length - 1)));
    },
    [items.length]
  );

  return (
    <LightboxContext.Provider
      value={{ isOpen, items, index, openLightbox, closeLightbox, prevImage, nextImage, goToImage }}
    >
      {children}
    </LightboxContext.Provider>
  );
};

export const useLightbox = () => useContext(LightboxContext);
