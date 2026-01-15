'use client';

import { SortMode } from '@/lib/types';

interface SortToggleProps {
  value: SortMode;
  onChange: (value: SortMode) => void;
}

export function SortToggle({ value, onChange }: SortToggleProps) {
  return (
    <div className="inline-flex items-center p-1 bg-background-subtle rounded-full">
      <button
        onClick={() => onChange('score')}
        className={`
          px-3 py-1.5 text-xs font-medium rounded-full
          transition-all duration-200
          ${value === 'score'
            ? 'bg-background-card text-foreground shadow-sm'
            : 'text-foreground-muted hover:text-foreground'
          }
        `}
      >
        Top
      </button>
      <button
        onClick={() => onChange('new')}
        className={`
          px-3 py-1.5 text-xs font-medium rounded-full
          transition-all duration-200
          ${value === 'new'
            ? 'bg-background-card text-foreground shadow-sm'
            : 'text-foreground-muted hover:text-foreground'
          }
        `}
      >
        New
      </button>
    </div>
  );
}
