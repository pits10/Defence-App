'use client';

import { useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, FileText } from 'lucide-react';
import { usePulseStore } from '@/store/usePulseStore';
import { SortMode } from '@/lib/types';
import { ArticleCard, SortToggle } from '@/components/ui';

export default function ThemePage() {
  const params = useParams();
  const slug = params.slug as string;

  const { themes, getArticlesByTheme, settings } = usePulseStore();
  const [sortBy, setSortBy] = useState<SortMode>(settings.defaultSort);

  const theme = themes.find((t) => t.slug === slug);
  const articles = getArticlesByTheme(slug, sortBy);

  if (!theme) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-foreground mb-2">Theme not found</h1>
          <Link href="/" className="text-accent hover:underline">
            Go back home
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-lg border-b border-border">
        <div className="max-w-4xl mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Link
                href="/"
                className="p-2 rounded-xl hover:bg-background-hover transition-colors"
              >
                <ArrowLeft className="w-5 h-5 text-foreground-muted" />
              </Link>
              <div>
                <h1 className="text-lg font-semibold text-foreground">{theme.name}</h1>
                <p className="text-xs text-foreground-muted">{articles.length} articles</p>
              </div>
            </div>
            <SortToggle value={sortBy} onChange={setSortBy} />
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-6 space-y-6">
        {/* Weekly Brief Placeholder */}
        <section className="bg-background-card border border-border rounded-2xl p-5">
          <div className="flex items-center gap-3 mb-3">
            <div className="p-2 rounded-lg bg-accent/10">
              <FileText className="w-4 h-4 text-accent" />
            </div>
            <div>
              <h2 className="font-semibold text-foreground">Weekly Brief</h2>
              <p className="text-xs text-foreground-muted">AI-generated summary coming soon</p>
            </div>
          </div>
          <div className="bg-background-subtle rounded-xl p-4">
            <p className="text-sm text-foreground-muted italic">
              This section will contain an AI-generated summary of the week&apos;s key developments
              in {theme.name}. Check back later for automated insights.
            </p>
          </div>
        </section>

        {/* Article List */}
        <section className="space-y-4">
          <h2 className="text-lg font-semibold text-foreground px-1">
            All Articles
          </h2>
          {articles.length > 0 ? (
            <div className="space-y-4">
              {articles.map((article, index) => (
                <div
                  key={article.id}
                  className="animate-fade-in"
                  style={{ animationDelay: `${index * 50}ms` }}
                >
                  <ArticleCard article={article} showThemes={false} />
                </div>
              ))}
            </div>
          ) : (
            <div className="py-12 text-center">
              <p className="text-foreground-muted">No articles in this theme yet.</p>
              <Link href="/add" className="text-accent hover:underline text-sm mt-2 inline-block">
                Add an article
              </Link>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
