'use client';

import { useEffect, useSyncExternalStore } from 'react';
import { Moon, Sun, Monitor } from 'lucide-react';
import { usePulseStore } from '@/store/usePulseStore';

// Simple hook to detect if we're on the client
function useIsClient() {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );
}

export function ThemeToggle() {
  const { settings, setTheme } = usePulseStore();
  const isClient = useIsClient();

  useEffect(() => {
    if (!isClient) return;

    const root = document.documentElement;
    const theme = settings.theme;

    if (theme === 'system') {
      const systemDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      root.classList.toggle('dark', systemDark);
    } else {
      root.classList.toggle('dark', theme === 'dark');
    }
  }, [settings.theme, isClient]);

  // Listen for system theme changes
  useEffect(() => {
    if (!isClient) return;
    if (settings.theme !== 'system') return;

    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = (e: MediaQueryListEvent) => {
      document.documentElement.classList.toggle('dark', e.matches);
    };

    mediaQuery.addEventListener('change', handler);
    return () => mediaQuery.removeEventListener('change', handler);
  }, [settings.theme, isClient]);

  if (!isClient) {
    return (
      <div className="w-10 h-10 rounded-xl bg-background-subtle animate-pulse" />
    );
  }

  const cycleTheme = () => {
    const themes: ('light' | 'dark' | 'system')[] = ['light', 'dark', 'system'];
    const currentIndex = themes.indexOf(settings.theme);
    const nextTheme = themes[(currentIndex + 1) % themes.length];
    setTheme(nextTheme);
  };

  const Icon = settings.theme === 'light' ? Sun : settings.theme === 'dark' ? Moon : Monitor;

  return (
    <button
      onClick={cycleTheme}
      className="
        p-2.5 rounded-xl
        bg-background-card border border-border
        hover:bg-background-hover
        transition-all duration-200
        focus-ring button-press
        flex items-center gap-2
      "
      aria-label={`Current theme: ${settings.theme}. Click to change.`}
    >
      <Icon className="w-5 h-5 text-foreground-muted" />
      <span className="text-xs font-medium text-foreground-muted capitalize hidden sm:inline">
        {settings.theme}
      </span>
    </button>
  );
}
