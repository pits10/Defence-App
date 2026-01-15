'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowLeft, Link as LinkIcon, Loader2, AlertCircle, Check } from 'lucide-react';
import { usePulseStore } from '@/store/usePulseStore';
import { OGPData, Tier, ImpactLevel, DocType } from '@/lib/types';
import { Skeleton } from '@/components/ui';

type FetchState = 'idle' | 'loading' | 'success' | 'error';

const TIER_OPTIONS: { value: Tier; label: string; description: string }[] = [
  { value: 'A', label: 'Tier A', description: 'Government / Official' },
  { value: 'B', label: 'Tier B', description: 'Major Press / Think Tank' },
  { value: 'C', label: 'Tier C', description: 'Blog / Expert Opinion' },
];

const IMPACT_OPTIONS: { value: ImpactLevel; label: string }[] = [
  { value: 'National', label: 'National' },
  { value: 'Program', label: 'Program' },
  { value: 'Corporate', label: 'Corporate' },
  { value: 'Product', label: 'Product' },
  { value: 'Opinion', label: 'Opinion' },
];

const DOC_TYPE_OPTIONS: { value: DocType; label: string }[] = [
  { value: 'Strategy', label: 'Strategy' },
  { value: 'Budget', label: 'Budget' },
  { value: 'Policy', label: 'Policy' },
  { value: 'AcquisitionPlan', label: 'Acquisition Plan' },
  { value: 'News', label: 'News' },
  { value: 'Opinion', label: 'Opinion' },
];

export default function AddArticlePage() {
  const router = useRouter();
  const { addArticle, themes } = usePulseStore();

  const [url, setUrl] = useState('');
  const [fetchState, setFetchState] = useState<FetchState>('idle');
  const [fetchError, setFetchError] = useState<string | null>(null);

  // Form fields
  const [title, setTitle] = useState('');
  const [source, setSource] = useState('');
  const [thumbnailUrl, setThumbnailUrl] = useState('');
  const [publishedAt, setPublishedAt] = useState('');
  const [tier, setTier] = useState<Tier>('B');
  const [impactLevel, setImpactLevel] = useState<ImpactLevel | ''>('');
  const [docType, setDocType] = useState<DocType | ''>('News');
  const [selectedThemes, setSelectedThemes] = useState<string[]>([]);

  const isValidUrl = (str: string): boolean => {
    try {
      const urlObj = new URL(str);
      return urlObj.protocol === 'http:' || urlObj.protocol === 'https:';
    } catch {
      return false;
    }
  };

  const handleFetchOGP = async () => {
    if (!isValidUrl(url)) {
      setFetchError('Please enter a valid URL starting with http:// or https://');
      return;
    }

    setFetchState('loading');
    setFetchError(null);

    try {
      const response = await fetch(`/api/og?url=${encodeURIComponent(url)}`);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to fetch URL');
      }

      const ogp = data as OGPData;

      if (ogp.title) setTitle(ogp.title);
      if (ogp.siteName) setSource(ogp.siteName);
      if (ogp.image) setThumbnailUrl(ogp.image);
      if (ogp.publishedAt) {
        const date = new Date(ogp.publishedAt);
        setPublishedAt(date.toISOString().split('T')[0]);
      }

      setFetchState('success');
    } catch (error) {
      console.error('OGP fetch error:', error);
      setFetchError(error instanceof Error ? error.message : 'Failed to fetch URL metadata');
      setFetchState('error');
    }
  };

  const handleThemeToggle = (slug: string) => {
    setSelectedThemes((prev) => {
      if (prev.includes(slug)) {
        return prev.filter((s) => s !== slug);
      }
      if (prev.length >= 2) {
        return [prev[1], slug];
      }
      return [...prev, slug];
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!url || !title) {
      setFetchError('URL and title are required');
      return;
    }

    addArticle({
      url,
      title,
      source: source || null,
      thumbnailUrl: thumbnailUrl || null,
      publishedAt: publishedAt ? new Date(publishedAt).toISOString() : null,
      tier,
      impactLevel: impactLevel || undefined,
      docType: docType || undefined,
      themeSlugs: selectedThemes,
    });

    router.push('/');
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-lg border-b border-border">
        <div className="max-w-2xl mx-auto px-4 py-3">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="p-2 rounded-xl hover:bg-background-hover transition-colors"
            >
              <ArrowLeft className="w-5 h-5 text-foreground-muted" />
            </Link>
            <h1 className="text-lg font-semibold text-foreground">Add Article</h1>
          </div>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* URL Input Section */}
          <div className="space-y-3">
            <label className="block text-sm font-medium text-foreground">
              Article URL
            </label>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <div className="absolute left-3 top-1/2 -translate-y-1/2">
                  <LinkIcon className="w-4 h-4 text-foreground-subtle" />
                </div>
                <input
                  type="text"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="https://example.com/article"
                  className="
                    w-full pl-10 pr-4 py-3
                    bg-background-card border border-border
                    rounded-xl text-foreground
                    placeholder:text-foreground-subtle
                    focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent
                    transition-all
                  "
                />
              </div>
              <button
                type="button"
                onClick={handleFetchOGP}
                disabled={!url || fetchState === 'loading'}
                className="
                  px-4 py-3 bg-accent text-white font-medium
                  rounded-xl hover:bg-accent-hover
                  disabled:opacity-50 disabled:cursor-not-allowed
                  transition-all focus-ring button-press
                  flex items-center gap-2
                "
              >
                {fetchState === 'loading' ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : fetchState === 'success' ? (
                  <Check className="w-4 h-4" />
                ) : (
                  'Fetch'
                )}
              </button>
            </div>
            {fetchError && (
              <div className="flex items-center gap-2 text-sm text-red-500">
                <AlertCircle className="w-4 h-4" />
                <span>{fetchError}</span>
              </div>
            )}
          </div>

          {/* Preview / Form Fields */}
          {fetchState === 'loading' && (
            <div className="space-y-4">
              <Skeleton className="h-40 w-full rounded-xl" />
              <Skeleton className="h-12 w-full rounded-xl" />
              <Skeleton className="h-12 w-2/3 rounded-xl" />
            </div>
          )}

          {(fetchState === 'success' || fetchState === 'error' || (fetchState === 'idle' && title)) && (
            <div className="space-y-4">
              {/* Thumbnail Preview */}
              {thumbnailUrl && (
                <div className="relative h-40 w-full rounded-xl overflow-hidden bg-background-subtle">
                  <Image
                    src={thumbnailUrl}
                    alt="Article thumbnail"
                    fill
                    className="object-cover"
                    unoptimized
                  />
                </div>
              )}

              {/* Title */}
              <div className="space-y-2">
                <label className="block text-sm font-medium text-foreground">
                  Title <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Article title"
                  required
                  className="
                    w-full px-4 py-3
                    bg-background-card border border-border
                    rounded-xl text-foreground
                    placeholder:text-foreground-subtle
                    focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent
                  "
                />
              </div>

              {/* Source & Date Row */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-foreground">
                    Source
                  </label>
                  <input
                    type="text"
                    value={source}
                    onChange={(e) => setSource(e.target.value)}
                    placeholder="e.g., Reuters"
                    className="
                      w-full px-4 py-3
                      bg-background-card border border-border
                      rounded-xl text-foreground
                      placeholder:text-foreground-subtle
                      focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent
                    "
                  />
                </div>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-foreground">
                    Published Date
                  </label>
                  <input
                    type="date"
                    value={publishedAt}
                    onChange={(e) => setPublishedAt(e.target.value)}
                    className="
                      w-full px-4 py-3
                      bg-background-card border border-border
                      rounded-xl text-foreground
                      focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent
                    "
                  />
                </div>
              </div>

              {/* Thumbnail URL */}
              <div className="space-y-2">
                <label className="block text-sm font-medium text-foreground">
                  Thumbnail URL
                </label>
                <input
                  type="text"
                  value={thumbnailUrl}
                  onChange={(e) => setThumbnailUrl(e.target.value)}
                  placeholder="https://example.com/image.jpg"
                  className="
                    w-full px-4 py-3
                    bg-background-card border border-border
                    rounded-xl text-foreground
                    placeholder:text-foreground-subtle
                    focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent
                  "
                />
              </div>

              {/* Tier Selection */}
              <div className="space-y-2">
                <label className="block text-sm font-medium text-foreground">
                  Credibility Tier
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {TIER_OPTIONS.map((option) => (
                    <button
                      key={option.value}
                      type="button"
                      onClick={() => setTier(option.value)}
                      className={`
                        p-3 rounded-xl border text-left transition-all
                        ${tier === option.value
                          ? 'border-accent bg-accent-subtle'
                          : 'border-border bg-background-card hover:border-foreground-subtle'
                        }
                      `}
                    >
                      <div className="text-sm font-medium text-foreground">{option.label}</div>
                      <div className="text-xs text-foreground-muted">{option.description}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Impact Level & Doc Type */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-foreground">
                    Impact Level
                  </label>
                  <select
                    value={impactLevel}
                    onChange={(e) => setImpactLevel(e.target.value as ImpactLevel | '')}
                    className="
                      w-full px-4 py-3
                      bg-background-card border border-border
                      rounded-xl text-foreground
                      focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent
                    "
                  >
                    <option value="">Not specified</option>
                    {IMPACT_OPTIONS.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-foreground">
                    Document Type
                  </label>
                  <select
                    value={docType}
                    onChange={(e) => setDocType(e.target.value as DocType | '')}
                    className="
                      w-full px-4 py-3
                      bg-background-card border border-border
                      rounded-xl text-foreground
                      focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent
                    "
                  >
                    <option value="">Not specified</option>
                    {DOC_TYPE_OPTIONS.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Theme Selection */}
              <div className="space-y-2">
                <label className="block text-sm font-medium text-foreground">
                  Themes <span className="text-foreground-subtle text-xs">(max 2)</span>
                </label>
                <div className="flex flex-wrap gap-2">
                  {themes.map((theme) => (
                    <button
                      key={theme.id}
                      type="button"
                      onClick={() => handleThemeToggle(theme.slug)}
                      className={`
                        px-3 py-1.5 rounded-full text-sm font-medium
                        transition-all
                        ${selectedThemes.includes(theme.slug)
                          ? 'bg-accent text-white'
                          : 'bg-background-subtle text-foreground-muted hover:bg-background-hover'
                        }
                      `}
                    >
                      {theme.name}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Submit Button */}
          <div className="pt-4 border-t border-border">
            <button
              type="submit"
              disabled={!url || !title}
              className="
                w-full py-3 px-4
                bg-accent text-white font-medium
                rounded-xl hover:bg-accent-hover
                disabled:opacity-50 disabled:cursor-not-allowed
                transition-all focus-ring button-press
              "
            >
              Save Article
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}
