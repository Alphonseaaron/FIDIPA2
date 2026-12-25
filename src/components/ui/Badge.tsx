import React from 'react';

type BadgeVariant = 'outline' | 'muted' | 'brand';

const CLASSES: Record<BadgeVariant, string> = {
  outline: 'border border-border bg-background text-muted-foreground',
  muted: 'border border-transparent bg-muted text-muted-foreground',
  brand: 'border border-primary/25 bg-brand-soft text-brand-ink',
};

export const Badge: React.FC<{
  children: React.ReactNode;
  variant?: BadgeVariant;
  className?: string;
}> = ({ children, variant = 'outline', className = '' }) => (
  <span
    className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 font-mono text-[11px] font-medium uppercase tracking-[0.08em] ${CLASSES[variant]} ${className}`}
  >
    {children}
  </span>
);
