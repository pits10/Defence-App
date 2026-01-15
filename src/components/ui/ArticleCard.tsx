'use client';

import Link from 'next/link';
import Image from 'next/image';
import { ExternalLink } from 'lucide-react';
import { Article, ArticleFlags } from '@/lib/types';
import { TierBadge, ThemeBadge } from './Badge';
import { FlagButtonGroup } from './PillToggle';
import { usePulseStore } from '@/store/usePulseStore';

interface ArticleCardProps {
  article: Article;
  variant?: 'default' | 'hero' | 'compact';
  showThemes?: boolean;
}

function formatDate(dateString: string | null): string {
  if (!dateString) return '';
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

  if (diffHours < 1) return 'Just now';
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;

  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });
}

export function ArticleCard({ article, variant = 'default', showThemes = true }: ArticleCardProps) {
  const { toggleFlag, themes } = usePulseStore();

  const handleToggleFlag = (flagName: keyof ArticleFlags) => {
    toggleFlag(article.id, flagName);
  };

  const themeNames = article.themeSlugs
    .map((slug) => themes.find((t) => t.slug === slug)?.name)
    .filter(Boolean) as string[];

  const dateDisplay = formatDate(article.publishedAt || article.createdAt);

  if (variant === 'hero') {
    return (
      <div className="bg-background-card rounded-2xl border border-border overflow-hidden card-hover">
        <Link href={`/articles/${article.id}`} className="block">
          {article.thumbnailUrl ? (
            <div className="relative h-40 w-full bg-background-subtle">
              <Image
                src={article.thumbnailUrl}
                alt=""
                fill
                className="object-cover"
                unoptimized
              />
            </div>
          ) : (
            <div className="h-40 w-full bg-gradient-to-br from-accent-subtle to-background-subtle flex items-center justify-center">
              <span className="text-4xl font-bold text-accent/20">DP</span>
            </div>
          )}
        </Link>
        <div className="p-4 space-y-3">
          <Link href={`/articles/${article.id}`} className="block group">
            <h3 className="font-semibold text-foreground leading-snug line-clamp-2 group-hover:text-accent transition-colors">
              {article.title}
            </h3>
          </Link>
          <div className="flex items-center gap-2 text-xs text-foreground-muted">
            {article.source && <span>{article.source}</span>}
            {article.source && dateDisplay && <span>·</span>}
            {dateDisplay && <span>{dateDisplay}</span>}
          </div>
          <div className="flex items-center justify-between pt-1">
            <div className="flex items-center gap-2 flex-wrap">
              <TierBadge tier={article.tier} />
              {showThemes && themeNames.slice(0, 1).map((name) => (
                <ThemeBadge key={name} name={name} />
              ))}
            </div>
            <FlagButtonGroup flags={article.flags} onToggle={handleToggleFlag} />
          </div>
        </div>
      </div>
    );
  }

  if (variant === 'compact') {
    return (
      <div className="bg-background-card rounded-xl border border-border p-3 card-hover">
        <Link href={`/articles/${article.id}`} className="flex gap-3">
          {article.thumbnailUrl ? (
            <div className="relative w-16 h-16 rounded-lg overflow-hidden flex-shrink-0 bg-background-subtle">
              <Image
                src={article.thumbnailUrl}
                alt=""
                fill
                className="object-cover"
                unoptimized
              />
            </div>
          ) : (
            <div className="w-16 h-16 rounded-lg bg-gradient-to-br from-accent-subtle to-background-subtle flex items-center justify-center flex-shrink-0">
              <span className="text-lg font-bold text-accent/30">DP</span>
            </div>
          )}
          <div className="flex-1 min-w-0">
            <h4 className="font-medium text-sm text-foreground line-clamp-2 leading-snug group-hover:text-accent transition-colors">
              {article.title}
            </h4>
            <div className="flex items-center gap-2 mt-1.5">
              <TierBadge tier={article.tier} />
              <span className="text-[10px] text-foreground-subtle">{dateDisplay}</span>
            </div>
          </div>
        </Link>
      </div>
    );
  }

  // Default variant
  return (
    <div className="bg-background-card rounded-2xl border border-border p-4 card-hover">
      <div className="flex gap-4">
        {article.thumbnailUrl ? (
          <Link href={`/articles/${article.id}`} className="flex-shrink-0">
            <div className="relative w-20 h-20 rounded-xl overflow-hidden bg-background-subtle">
              <Image
                src={article.thumbnailUrl}
                alt=""
                fill
                className="object-cover"
                unoptimized
              />
            </div>
          </Link>
        ) : (
          <Link href={`/articles/${article.id}`} className="flex-shrink-0">
            <div className="w-20 h-20 rounded-xl bg-gradient-to-br from-accent-subtle to-background-subtle flex items-center justify-center">
              <span className="text-xl font-bold text-accent/30">DP</span>
            </div>
          </Link>
        )}
        <div className="flex-1 min-w-0 space-y-2">
          <Link href={`/articles/${article.id}`} className="block group">
            <h3 className="font-semibold text-foreground leading-snug line-clamp-2 group-hover:text-accent transition-colors">
              {article.title}
            </h3>
          </Link>
          <div className="flex items-center gap-2 text-xs text-foreground-muted">
            {article.source && <span>{article.source}</span>}
            {article.source && dateDisplay && <span>·</span>}
            {dateDisplay && <span>{dateDisplay}</span>}
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            <TierBadge tier={article.tier} />
            {showThemes && themeNames.map((name) => (
              <ThemeBadge key={name} name={name} />
            ))}
          </div>
        </div>
      </div>
      <div className="flex items-center justify-between mt-3 pt-3 border-t border-border-subtle">
        <a
          href={article.url}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-1 text-xs text-foreground-subtle hover:text-accent transition-colors"
          onClick={(e) => e.stopPropagation()}
        >
          <ExternalLink className="w-3 h-3" />
          <span>Open original</span>
        </a>
        <FlagButtonGroup flags={article.flags} onToggle={handleToggleFlag} />
      </div>
    </div>
  );
}
