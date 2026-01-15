'use client';

import { Tier } from '@/lib/types';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'default' | 'tier-a' | 'tier-b' | 'tier-c' | 'accent' | 'muted';
  size?: 'sm' | 'md';
}

const variantStyles: Record<string, string> = {
  default: 'bg-background-subtle text-foreground-muted',
  'tier-a': 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
  'tier-b': 'bg-blue-500/10 text-blue-600 dark:text-blue-400',
  'tier-c': 'bg-violet-500/10 text-violet-600 dark:text-violet-400',
  accent: 'bg-accent-subtle text-accent',
  muted: 'bg-background-hover text-foreground-subtle',
};

const sizeStyles: Record<string, string> = {
  sm: 'px-2 py-0.5 text-[10px]',
  md: 'px-2.5 py-1 text-xs',
};

export function Badge({ children, variant = 'default', size = 'sm' }: BadgeProps) {
  return (
    <span
      className={`
        inline-flex items-center font-medium rounded-full
        ${variantStyles[variant]}
        ${sizeStyles[size]}
      `}
    >
      {children}
    </span>
  );
}

export function TierBadge({ tier }: { tier: Tier }) {
  return (
    <Badge variant={`tier-${tier.toLowerCase()}` as 'tier-a' | 'tier-b' | 'tier-c'} size="sm">
      Tier {tier}
    </Badge>
  );
}

export function ThemeBadge({ name }: { name: string }) {
  return (
    <Badge variant="muted" size="sm">
      {name}
    </Badge>
  );
}
