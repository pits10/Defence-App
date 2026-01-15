# Defense Pulse

A premium defense news reader PWA for tracking and analyzing defense, aerospace, and security news. Built with Next.js 14, TypeScript, Tailwind CSS, and Zustand.

## Features (MVP)

### Core Functionality
- **Article Management**: Add articles via URL with automatic OGP metadata extraction
- **Smart Scoring**: Rule-based importance ranking based on credibility, freshness, impact, and reference value
- **Today's Pulse**: Top 5 most important articles displayed prominently
- **Theme Organization**: Articles organized by defense themes (Policy & Alliance, Acquisition, UAV, AI/Cyber, etc.)
- **Persistent Storage**: All data saved to localStorage - no backend required

### Premium UI/UX
- **Dark/Light Mode**: Seamless theme switching with system preference detection
- **Fintech-inspired Design**: Clean, minimal, professional aesthetic
- **Responsive**: Optimized for mobile and desktop
- **Smooth Animations**: Micro-interactions for a polished experience

## Getting Started

### Prerequisites
- Node.js 18+
- npm or yarn

### Installation

```bash
# Install dependencies
npm install

# Start development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Build for Production

```bash
npm run build
npm start
```

## Project Structure

```
src/
├── app/                    # Next.js App Router pages
│   ├── add/               # Add article page
│   ├── articles/[id]/     # Article detail page
│   ├── themes/[slug]/     # Theme page
│   ├── api/og/            # OGP fetching API route
│   └── page.tsx           # Home page
├── components/ui/          # Reusable UI components
│   ├── ArticleCard.tsx
│   ├── Badge.tsx
│   ├── Header.tsx
│   ├── Lane.tsx
│   ├── PillToggle.tsx
│   ├── Skeleton.tsx
│   ├── SortToggle.tsx
│   └── ThemeToggle.tsx
├── lib/
│   └── types.ts           # TypeScript type definitions
└── store/
    └── usePulseStore.ts   # Zustand store with persistence
```

## Scoring System

Articles are scored using the following formula:

```
Score = Credibility × Freshness × Impact × Reference Value
```

### Scoring Factors

| Factor | Values |
|--------|--------|
| **Credibility (Tier)** | A: 1.0, B: 0.85, C: 0.6 |
| **Freshness** | <24h: 1.0, <3d: 0.85, <7d: 0.7, older: 0.5 |
| **Impact Level** | National: 1.2, Program: 1.0, Corporate: 0.9, Product: 0.75, Opinion: 0.6 |
| **Document Type** | Strategy/Budget/Policy: 1.1, News: 0.9, Opinion: 0.7 |

## Available Themes

1. Policy & Alliance
2. Acquisition / FMS / DCS
3. Equipment Transfer
4. Industrial Base & MRO
5. UAV & Counter-UAV
6. AI / Cyber / ISR
7. GCAP

## Technology Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS v4
- **State Management**: Zustand with localStorage persistence
- **Icons**: Lucide React
- **Animations**: Framer Motion (available)
- **OGP Parsing**: Cheerio

## Future Expansion Points

The MVP is designed for easy extension:

### RSS/News API Integration
- Add fetch functions in `/src/lib/fetchers/`
- Connect to store's `addArticle` action
- Implement background sync in service worker

### LLM Summary Generation
- `summaryShort` and `whyItMatters` fields ready in Article type
- Add API route at `/api/summarize`
- Call from article detail page or batch process

### Weekly Brief Generation
- Placeholder UI already in theme pages
- Add `/api/brief` route for LLM generation
- Store in theme or separate collection

### User Authentication
- Add auth provider in layout
- Extend UserSettings type
- Sync to cloud storage

## PWA Support

The app includes PWA configuration:
- `public/manifest.json` - App manifest
- Theme color integration
- Apple Web App support

To add full offline support, implement a service worker.

## License

MIT
