'use client';

import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import { Article } from '@/lib/types';
import { ArticleCard } from './ArticleCard';

interface LaneProps {
  title: string;
  href?: string;
  articles: Article[];
  emptyMessage?: string;
}

export function Lane({ title, href, articles, emptyMessage = 'No articles yet' }: LaneProps) {
  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between px-1">
        <h2 className="text-lg font-semibold text-foreground">{title}</h2>
        {href && (
          <Link
            href={href}
            className="flex items-center gap-1 text-sm text-foreground-muted hover:text-accent transition-colors"
          >
            <span>More</span>
            <ChevronRight className="w-4 h-4" />
          </Link>
        )}
      </div>
      {articles.length > 0 ? (
        <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide scroll-snap-x -mx-1 px-1">
          {articles.map((article, index) => (
            <div
              key={article.id}
              className="flex-shrink-0 w-[280px] scroll-snap-start animate-fade-in"
              style={{ animationDelay: `${index * 50}ms` }}
            >
              <ArticleCard article={article} variant="compact" showThemes={false} />
            </div>
          ))}
        </div>
      ) : (
        <div className="py-8 text-center text-foreground-subtle text-sm">
          {emptyMessage}
        </div>
      )}
    </section>
  );
}
