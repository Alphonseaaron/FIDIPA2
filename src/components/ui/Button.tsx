import React from 'react';

type ButtonVariant = 'primary' | 'ink' | 'outline' | 'ghost';
type ButtonSize = 'sm' | 'md' | 'lg' | 'icon';

// Primary uses #017A14 (exact Hue 130° FIDIPA brand green darkened slightly for 5.5:1 WCAG AA white-text contrast)
const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-[#017A14] text-white border border-[#016610] hover:bg-[#016610] active:scale-[0.99] dark:bg-[#19b533] dark:text-[#041207] dark:border-[#22c53b]/50 dark:hover:bg-[#23c73e]',
  ink:
    'bg-foreground text-background border border-foreground hover:opacity-90 active:scale-[0.99]',
  outline:
    'bg-background text-foreground border border-border hover:bg-muted active:scale-[0.99]',
  ghost:
    'bg-transparent text-muted-foreground hover:text-foreground hover:bg-muted/80',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'h-8 px-3 text-xs gap-1.5 rounded-md',
  md: 'h-9 px-4 text-[0.84rem] gap-2 rounded-md',
  lg: 'h-11 px-5 text-sm gap-2 rounded-md',
  icon: 'h-8 w-8 rounded-md p-0',
};

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'outline',
  size = 'md',
  className = '',
  children,
  ...rest
}) => (
  <button
    className={`inline-flex items-center justify-center whitespace-nowrap font-medium transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-45 ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`}
    {...rest}
  >
    {children}
  </button>
);
