'use client';

import { usePulseStore } from '@/store/usePulseStore';
import { Header, ArticleCard, Lane } from '@/components/ui';
import { Zap } from 'lucide-react';

export default function HomePage() {
  const { getTopPulseArticles, getArticlesByTheme, themes, articles } = usePulseStore();

  const pulseArticles = getTopPulseArticles(5);

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="max-w-4xl mx-auto px-4 py-6 space-y-8">
        {/* Today's Pulse Section */}
        <section className="space-y-4">
          <div className="flex items-center gap-2 px-1">
            <div className="p-1.5 rounded-lg bg-amber-500/10">
              <Zap className="w-4 h-4 text-amber-500" />
            </div>
            <h2 className="text-lg font-semibold text-foreground">Today&apos;s Pulse</h2>
            <span className="text-xs text-foreground-subtle">Top {pulseArticles.length} stories</span>
          </div>

          {pulseArticles.length > 0 ? (
            <div className="space-y-4">
              {/* Hero card for top article */}
              {pulseArticles[0] && (
                <div className="animate-fade-in">
                  <ArticleCard article={pulseArticles[0]} variant="hero" />
                </div>
              )}

              {/* Rest of the pulse articles */}
              {pulseArticles.length > 1 && (
                <div className="grid gap-4 sm:grid-cols-2">
                  {pulseArticles.slice(1).map((article, index) => (
                    <div
                      key={article.id}
                      className="animate-fade-in"
                      style={{ animationDelay: `${(index + 1) * 100}ms` }}
                    >
                      <ArticleCard article={article} variant="default" />
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="py-16 text-center">
              <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-background-subtle flex items-center justify-center">
                <Zap className="w-8 h-8 text-foreground-subtle" />
              </div>
              <h3 className="text-lg font-medium text-foreground mb-2">No articles yet</h3>
              <p className="text-sm text-foreground-muted max-w-sm mx-auto">
                Add your first article to start tracking defense news. Click the &ldquo;Add&rdquo; button above.
              </p>
            </div>
          )}
        </section>

        {/* Theme Lanes */}
        {articles.length > 0 && (
          <section className="space-y-6">
            <h2 className="text-lg font-semibold text-foreground px-1">Themes</h2>
            {themes.map((theme) => {
              const themeArticles = getArticlesByTheme(theme.slug).slice(0, 3);
              if (themeArticles.length === 0) return null;
              return (
                <Lane
                  key={theme.id}
                  title={theme.name}
                  href={`/themes/${theme.slug}`}
                  articles={themeArticles}
                />
              );
            })}
          </section>
        )}

        {/* All Themes Overview (when no articles) */}
        {articles.length === 0 && (
          <section className="space-y-4">
            <h2 className="text-lg font-semibold text-foreground px-1">Available Themes</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {themes.map((theme) => (
                <div
                  key={theme.id}
                  className="p-4 rounded-xl border border-border bg-background-card text-center"
                >
                  <span className="text-sm font-medium text-foreground-muted">{theme.name}</span>
                </div>
              ))}
            </div>
          </section>
        )}
      </main>

      {/* Footer */}
      <footer className="mt-12 py-6 border-t border-border">
        <div className="max-w-4xl mx-auto px-4 text-center text-xs text-foreground-subtle">
          Defense Pulse MVP - Your daily defense intelligence briefing
        </div>
      </footer>
    </div>
  );
}
