import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { v4 as uuidv4 } from 'uuid';
import {
  Article,
  Theme,
  UserSettings,
  ArticleFlags,
  SCORING_CONFIG,
  INITIAL_THEMES,
} from '@/lib/types';

interface PulseStore {
  // State
  articles: Article[];
  themes: Theme[];
  settings: UserSettings;

  // Actions - Articles
  addArticle: (article: Omit<Article, 'id' | 'createdAt' | 'updatedAt' | 'flags'> & { flags?: Partial<ArticleFlags> }) => string;
  updateArticle: (id: string, patch: Partial<Article>) => void;
  deleteArticle: (id: string) => void;
  toggleFlag: (id: string, flagName: keyof ArticleFlags) => void;
  setArticleThemes: (id: string, themeSlugs: string[]) => void;

  // Actions - Settings
  updateSettings: (patch: Partial<UserSettings>) => void;
  setTheme: (theme: 'light' | 'dark' | 'system') => void;

  // Computed/Selectors
  computeScore: (article: Article) => number;
  getTopPulseArticles: (limit?: number) => Article[];
  getArticlesByTheme: (slug: string, sortBy?: 'score' | 'new') => Article[];
  getArticleById: (id: string) => Article | undefined;
}

// Helper: Calculate days since a date
function daysSince(dateString: string): number {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  return diffMs / (1000 * 60 * 60 * 24);
}

// Helper: Calculate freshness score
function getFreshnessScore(article: Article): number {
  const dateStr = article.publishedAt || article.createdAt;
  const days = daysSince(dateStr);

  if (days <= SCORING_CONFIG.freshness.day1.threshold) {
    return SCORING_CONFIG.freshness.day1.value;
  }
  if (days <= SCORING_CONFIG.freshness.day3.threshold) {
    return SCORING_CONFIG.freshness.day3.value;
  }
  if (days <= SCORING_CONFIG.freshness.day7.threshold) {
    return SCORING_CONFIG.freshness.day7.value;
  }
  return SCORING_CONFIG.freshness.older.value;
}

export const usePulseStore = create<PulseStore>()(
  persist(
    (set, get) => ({
      // Initial State
      articles: [],
      themes: INITIAL_THEMES,
      settings: {
        defaultSort: 'score',
        pulseWindowDays: 7,
        language: 'ja',
        theme: 'system',
      },

      // Actions - Articles
      addArticle: (articleData) => {
        const now = new Date().toISOString();
        const id = uuidv4();
        const newArticle: Article = {
          ...articleData,
          id,
          createdAt: now,
          updatedAt: now,
          themeSlugs: articleData.themeSlugs.slice(0, 2), // Max 2 themes
          flags: {
            saved: false,
            readLater: false,
            important: false,
            read: false,
            ...articleData.flags,
          },
        };
        set((state) => ({
          articles: [newArticle, ...state.articles],
        }));
        return id;
      },

      updateArticle: (id, patch) => {
        set((state) => ({
          articles: state.articles.map((article) =>
            article.id === id
              ? {
                  ...article,
                  ...patch,
                  updatedAt: new Date().toISOString(),
                  themeSlugs: patch.themeSlugs
                    ? patch.themeSlugs.slice(0, 2)
                    : article.themeSlugs,
                }
              : article
          ),
        }));
      },

      deleteArticle: (id) => {
        set((state) => ({
          articles: state.articles.filter((article) => article.id !== id),
        }));
      },

      toggleFlag: (id, flagName) => {
        set((state) => ({
          articles: state.articles.map((article) =>
            article.id === id
              ? {
                  ...article,
                  flags: {
                    ...article.flags,
                    [flagName]: !article.flags[flagName],
                  },
                  updatedAt: new Date().toISOString(),
                }
              : article
          ),
        }));
      },

      setArticleThemes: (id, themeSlugs) => {
        get().updateArticle(id, { themeSlugs: themeSlugs.slice(0, 2) });
      },

      // Actions - Settings
      updateSettings: (patch) => {
        set((state) => ({
          settings: { ...state.settings, ...patch },
        }));
      },

      setTheme: (theme) => {
        set((state) => ({
          settings: { ...state.settings, theme },
        }));
      },

      // Computed/Selectors
      computeScore: (article) => {
        const credibility = SCORING_CONFIG.tier[article.tier];
        const freshness = getFreshnessScore(article);
        const impact = article.impactLevel
          ? SCORING_CONFIG.impact[article.impactLevel]
          : SCORING_CONFIG.impact.default;
        const reference = article.docType
          ? SCORING_CONFIG.reference[article.docType]
          : SCORING_CONFIG.reference.default;

        return credibility * freshness * impact * reference;
      },

      getTopPulseArticles: (limit = 5) => {
        const state = get();
        const windowDays = state.settings.pulseWindowDays;

        // Filter articles within the pulse window
        const recentArticles = state.articles.filter((article) => {
          const dateStr = article.publishedAt || article.createdAt;
          return daysSince(dateStr) <= windowDays;
        });

        // Sort by score descending
        return recentArticles
          .map((article) => ({
            article,
            score: state.computeScore(article),
          }))
          .sort((a, b) => b.score - a.score)
          .slice(0, limit)
          .map((item) => item.article);
      },

      getArticlesByTheme: (slug, sortBy = 'score') => {
        const state = get();
        const themeArticles = state.articles.filter((article) =>
          article.themeSlugs.includes(slug)
        );

        if (sortBy === 'new') {
          return themeArticles.sort((a, b) => {
            const dateA = new Date(a.publishedAt || a.createdAt).getTime();
            const dateB = new Date(b.publishedAt || b.createdAt).getTime();
            return dateB - dateA;
          });
        }

        // Sort by score
        return themeArticles
          .map((article) => ({
            article,
            score: state.computeScore(article),
          }))
          .sort((a, b) => b.score - a.score)
          .map((item) => item.article);
      },

      getArticleById: (id) => {
        return get().articles.find((article) => article.id === id);
      },
    }),
    {
      name: 'defense-pulse-storage',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        articles: state.articles,
        themes: state.themes,
        settings: state.settings,
      }),
    }
  )
);

// Hook for accessing score computation outside store
export function useArticleScore(article: Article): number {
  return usePulseStore.getState().computeScore(article);
}
