'use client';

import Link from 'next/link';
import { Plus, Shield } from 'lucide-react';
import { ThemeToggle } from './ThemeToggle';

function formatCurrentDate(): string {
  return new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });
}

export function Header() {
  return (
    <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-lg border-b border-border">
      <div className="max-w-4xl mx-auto px-4 py-3">
        <div className="flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 group">
            <div className="p-1.5 rounded-lg bg-accent/10 group-hover:bg-accent/20 transition-colors">
              <Shield className="w-5 h-5 text-accent" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-foreground leading-none">
                Defense Pulse
              </h1>
              <p className="text-[10px] text-foreground-subtle mt-0.5">
                {formatCurrentDate()}
              </p>
            </div>
          </Link>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Link
              href="/add"
              className="
                flex items-center gap-1.5 px-3 py-2.5
                bg-accent text-white font-medium text-sm
                rounded-xl hover:bg-accent-hover
                transition-all duration-200
                focus-ring button-press
              "
            >
              <Plus className="w-4 h-4" />
              <span className="hidden sm:inline">Add</span>
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
}
