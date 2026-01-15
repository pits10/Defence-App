'use client';

import { Bookmark, Clock, Star } from 'lucide-react';
import { ArticleFlags } from '@/lib/types';

interface PillToggleProps {
  flagName: keyof ArticleFlags;
  active: boolean;
  onToggle: () => void;
  size?: 'sm' | 'md';
}

const flagConfig = {
  saved: { icon: Bookmark, label: 'Save', activeColor: 'text-blue-500' },
  readLater: { icon: Clock, label: 'Later', activeColor: 'text-amber-500' },
  important: { icon: Star, label: 'Important', activeColor: 'text-yellow-500' },
  read: { icon: null, label: 'Read', activeColor: 'text-green-500' },
};

export function PillToggle({ flagName, active, onToggle, size = 'sm' }: PillToggleProps) {
  const config = flagConfig[flagName];
  const Icon = config.icon;

  const sizeClasses = size === 'sm'
    ? 'px-2 py-1 text-[10px] gap-1'
    : 'px-3 py-1.5 text-xs gap-1.5';

  const iconSize = size === 'sm' ? 'w-3 h-3' : 'w-4 h-4';

  return (
    <button
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        onToggle();
      }}
      className={`
        inline-flex items-center font-medium rounded-full
        transition-all duration-200
        focus-ring button-press
        ${sizeClasses}
        ${active
          ? `bg-background-subtle ${config.activeColor}`
          : 'bg-transparent text-foreground-subtle hover:bg-background-hover'
        }
      `}
      aria-label={`${active ? 'Remove from' : 'Add to'} ${config.label}`}
      aria-pressed={active}
    >
      {Icon && <Icon className={`${iconSize} ${active ? 'fill-current' : ''}`} />}
      <span className="hidden sm:inline">{config.label}</span>
    </button>
  );
}

interface FlagButtonGroupProps {
  flags: ArticleFlags;
  onToggle: (flagName: keyof ArticleFlags) => void;
}

export function FlagButtonGroup({ flags, onToggle }: FlagButtonGroupProps) {
  return (
    <div className="flex items-center gap-1">
      <PillToggle
        flagName="saved"
        active={flags.saved}
        onToggle={() => onToggle('saved')}
      />
      <PillToggle
        flagName="readLater"
        active={flags.readLater}
        onToggle={() => onToggle('readLater')}
      />
      <PillToggle
        flagName="important"
        active={flags.important}
        onToggle={() => onToggle('important')}
      />
    </div>
  );
}
