'use client';

import { useState, useMemo, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import {
  ArrowLeft,
  ExternalLink,
  Trash2,
  Calendar,
  Building2,
  Save,
} from 'lucide-react';
import { usePulseStore } from '@/store/usePulseStore';
import { ArticleFlags } from '@/lib/types';
import { TierBadge, ThemeBadge, FlagButtonGroup } from '@/components/ui';

// Separate component that resets state when article changes
function ArticleEditor({ articleId }: { articleId: string }) {
  const router = useRouter();

  const { getArticleById, updateArticle, deleteArticle, toggleFlag, themes, computeScore } =
    usePulseStore();

  const article = getArticleById(articleId);

  // Initialize state with article values
  const [summaryShort, setSummaryShort] = useState(article?.summaryShort || '');
  const [whyItMatters, setWhyItMatters] = useState(article?.whyItMatters || '');

  // Compute hasChanges without useEffect
  const hasChanges = useMemo(() => {
    if (!article) return false;
    return (
      summaryShort !== (article.summaryShort || '') ||
      whyItMatters !== (article.whyItMatters || '')
    );
  }, [summaryShort, whyItMatters, article]);

  const themeNames = useMemo(() => {
    if (!article) return [];
    return article.themeSlugs
      .map((slug) => themes.find((t) => t.slug === slug)?.name)
      .filter(Boolean) as string[];
  }, [article, themes]);

  const score = article ? computeScore(article) : 0;

  const formatDate = useCallback((dateString: string | null) => {
    if (!dateString) return 'Unknown';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  }, []);

  const handleSave = useCallback(() => {
    updateArticle(articleId, {
      summaryShort: summaryShort || undefined,
      whyItMatters: whyItMatters || undefined,
    });
  }, [articleId, summaryShort, whyItMatters, updateArticle]);

  const handleDelete = useCallback(() => {
    if (confirm('Are you sure you want to delete this article?')) {
      deleteArticle(articleId);
      router.push('/');
    }
  }, [articleId, deleteArticle, router]);

  const handleToggleFlag = useCallback((flagName: keyof ArticleFlags) => {
    toggleFlag(articleId, flagName);
  }, [articleId, toggleFlag]);

  if (!article) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-foreground mb-2">Article not found</h1>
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
        <div className="max-w-3xl mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <button
              onClick={() => router.back()}
              className="p-2 rounded-xl hover:bg-background-hover transition-colors"
            >
              <ArrowLeft className="w-5 h-5 text-foreground-muted" />
            </button>
            <div className="flex items-center gap-2">
              {hasChanges && (
                <button
                  onClick={handleSave}
                  className="flex items-center gap-1.5 px-3 py-2 bg-accent text-white font-medium text-sm rounded-xl hover:bg-accent-hover transition-all"
                >
                  <Save className="w-4 h-4" />
                  <span>Save</span>
                </button>
              )}
              <button
                onClick={handleDelete}
                className="p-2 rounded-xl hover:bg-red-500/10 text-foreground-muted hover:text-red-500 transition-colors"
              >
                <Trash2 className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 py-6 space-y-6">
        {/* Hero Image */}
        {article.thumbnailUrl && (
          <div className="relative h-48 sm:h-64 w-full rounded-2xl overflow-hidden bg-background-subtle">
            <Image
              src={article.thumbnailUrl}
              alt=""
              fill
              className="object-cover"
              unoptimized
            />
          </div>
        )}

        {/* Article Info */}
        <div className="space-y-4">
          <h1 className="text-2xl font-bold text-foreground leading-tight">
            {article.title}
          </h1>

          <div className="flex flex-wrap items-center gap-3 text-sm">
            {article.source && (
              <div className="flex items-center gap-1.5 text-foreground-muted">
                <Building2 className="w-4 h-4" />
                <span>{article.source}</span>
              </div>
            )}
            <div className="flex items-center gap-1.5 text-foreground-muted">
              <Calendar className="w-4 h-4" />
              <span>{formatDate(article.publishedAt || article.createdAt)}</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <TierBadge tier={article.tier} />
            {article.impactLevel && (
              <span className="px-2 py-0.5 text-[10px] font-medium rounded-full bg-background-subtle text-foreground-muted">
                {article.impactLevel}
              </span>
            )}
            {article.docType && (
              <span className="px-2 py-0.5 text-[10px] font-medium rounded-full bg-background-subtle text-foreground-muted">
                {article.docType}
              </span>
            )}
            {themeNames.map((name) => (
              <ThemeBadge key={name} name={name} />
            ))}
          </div>

          {/* Score Display */}
          <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-background-subtle rounded-full">
            <span className="text-xs text-foreground-muted">Score:</span>
            <span className="text-sm font-semibold text-foreground">
              {score.toFixed(2)}
            </span>
          </div>
        </div>

        {/* Summary Section */}
        <div className="space-y-4">
          <div className="bg-background-card border border-border rounded-2xl p-4 space-y-3">
            <label className="block text-sm font-medium text-foreground">
              30-Second Summary
            </label>
            <textarea
              value={summaryShort}
              onChange={(e) => setSummaryShort(e.target.value)}
              placeholder="Add a brief summary of this article..."
              rows={4}
              className="
                w-full px-4 py-3
                bg-background-subtle border-0
                rounded-xl text-foreground text-sm
                placeholder:text-foreground-subtle
                focus:outline-none focus:ring-2 focus:ring-accent
                resize-none
              "
            />
          </div>

          <div className="bg-background-card border border-border rounded-2xl p-4 space-y-3">
            <label className="block text-sm font-medium text-foreground">
              Why It Matters
            </label>
            <textarea
              value={whyItMatters}
              onChange={(e) => setWhyItMatters(e.target.value)}
              placeholder="Explain the significance of this article..."
              rows={2}
              className="
                w-full px-4 py-3
                bg-background-subtle border-0
                rounded-xl text-foreground text-sm
                placeholder:text-foreground-subtle
                focus:outline-none focus:ring-2 focus:ring-accent
                resize-none
              "
            />
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-between pt-4 border-t border-border">
          <FlagButtonGroup flags={article.flags} onToggle={handleToggleFlag} />
          <a
            href={article.url}
            target="_blank"
            rel="noopener noreferrer"
            className="
              flex items-center gap-2 px-4 py-2
              bg-background-card border border-border
              text-foreground font-medium text-sm
              rounded-xl hover:bg-background-hover
              transition-all
            "
          >
            <ExternalLink className="w-4 h-4" />
            <span>Read Original</span>
          </a>
        </div>
      </main>
    </div>
  );
}

export default function ArticleDetailPage() {
  const params = useParams();
  const id = params.id as string;

  // Use key to reset component state when article ID changes
  return <ArticleEditor key={id} articleId={id} />;
}
