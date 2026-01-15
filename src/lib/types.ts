// Defense Pulse - Type Definitions

export type Tier = 'A' | 'B' | 'C';

export type ImpactLevel = 'National' | 'Program' | 'Corporate' | 'Product' | 'Opinion';

export type DocType = 'Strategy' | 'Budget' | 'Policy' | 'AcquisitionPlan' | 'News' | 'Opinion';

export type SortMode = 'score' | 'new';

export interface ArticleFlags {
  saved: boolean;
  readLater: boolean;
  important: boolean;
  read: boolean;
}

export interface Article {
  id: string;
  url: string;
  title: string;
  source: string | null;
  thumbnailUrl: string | null;
  publishedAt: string | null; // ISO string
  createdAt: string; // ISO string
  updatedAt: string; // ISO string
  themeSlugs: string[]; // max 2
  tier: Tier;
  impactLevel?: ImpactLevel;
  docType?: DocType;
  summaryShort?: string;
  whyItMatters?: string;
  flags: ArticleFlags;
}

export interface Theme {
  id: string;
  slug: string;
  name: string;
  order: number;
}

export interface UserSettings {
  defaultSort: SortMode;
  pulseWindowDays: number;
  language: 'ja' | 'en';
  theme: 'light' | 'dark' | 'system';
}

export interface OGPData {
  title: string | null;
  siteName: string | null;
  image: string | null;
  description: string | null;
  publishedAt: string | null;
}

// Scoring constants
export const SCORING_CONFIG = {
  tier: {
    A: 1.0,
    B: 0.85,
    C: 0.6,
  },
  freshness: {
    day1: { threshold: 1, value: 1.0 },
    day3: { threshold: 3, value: 0.85 },
    day7: { threshold: 7, value: 0.7 },
    older: { value: 0.5 },
  },
  impact: {
    National: 1.2,
    Program: 1.0,
    Corporate: 0.9,
    Product: 0.75,
    Opinion: 0.6,
    default: 0.85,
  },
  reference: {
    Strategy: 1.1,
    Budget: 1.1,
    Policy: 1.1,
    AcquisitionPlan: 1.1,
    News: 0.9,
    Opinion: 0.7,
    default: 0.9,
  },
} as const;

// Initial themes seed data
export const INITIAL_THEMES: Theme[] = [
  { id: 'theme-1', slug: 'policy-alliance', name: 'Policy & Alliance', order: 1 },
  { id: 'theme-2', slug: 'acquisition-fms-dcs', name: 'Acquisition / FMS / DCS', order: 2 },
  { id: 'theme-3', slug: 'equipment-transfer', name: 'Equipment Transfer', order: 3 },
  { id: 'theme-4', slug: 'industrial-base-mro', name: 'Industrial Base & MRO', order: 4 },
  { id: 'theme-5', slug: 'uav-counteruav', name: 'UAV & Counter-UAV', order: 5 },
  { id: 'theme-6', slug: 'ai-cyber-isr', name: 'AI / Cyber / ISR', order: 6 },
  { id: 'theme-7', slug: 'gcap', name: 'GCAP', order: 7 },
];
