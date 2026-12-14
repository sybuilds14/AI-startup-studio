# AI Startup Studio

**Assignment 02 – AI Startup Studio** is a full-stack, offline-capable SaaS workspace that helps entrepreneurs, founders, and students transform early startup concepts into complete business plans using **Google Gemini AI**.

## Core Modules

1. **Dashboard**: Central project workspace with startup metrics, search/status filtering, inline project renaming, duplication, deletion, JSON import/export, and quick module shortcuts.
2. **AI Startup Idea Generator**: Generates structured startup concepts (problem, solution, target audience, UVP, features, revenue opportunities, challenges) from sector, budget, and founder preferences via Gemini AI.
3. **AI Branding Studio**: Produces brand name suggestions, taglines, personality traits, mission/vision/positioning, copyable HEX color palettes, typography pairings, and downloadable geometric SVG logo concepts.
4. **Market Research Generator**: Creates structured industry overviews, customer segment priority breakdowns, qualitative competitor comparison tables, SWOT matrices, and explicit AI strategic assumption disclosures.
5. **Interactive Business Model Canvas**: Authentic 9-block Osterwalder layout supporting full AI generation, per-block AI regeneration, inline editing, custom additions, and Markdown/PDF export.
6. **AI Launch Planner**: 5-phase actionable roadmap (*Research and Validation*, *Planning and Development*, *Pre-launch Preparation*, *Product Launch*, *Post-launch Growth*) with interactive milestone checklists and progress tracking.
7. **Presentation Mode**: 10-slide interactive pitch deck with keyboard navigation and fullscreen mode.
8. **PDF Export**: Client-side multi-page PDF business plan generation via `jsPDF` with cover band, structured sections, and automatic page numbering.
9. **Shareable Projects**: Read-only project sharing via LZ-compressed portable links (`?share=...`), server snapshot links (`/api/share`), and portable JSON export/import.
10. **Prompt Library**: Curated templates across 9 business planning categories plus custom user-saved prompts that pre-fill target modules directly.
11. **Offline & PWA Support**: Installable Progressive Web App (`vite-plugin-pwa`) with IndexedDB/localStorage persistence and an offline status indicator.

## Technology Stack

- **Frontend**: React 19, Vite, TypeScript, Tailwind CSS v4, React Context API, Lucide React
- **AI Integration**: `@google/genai` SDK (`gemini-4-hydrogen`) executed strictly server-side
- **Server / Serverless**: Express (`server.ts`) for local/container hosting + Vercel serverless handler (`api/ai.ts`)
- **Persistence**: IndexedDB (`ai_startup_studio_db`) with `localStorage` mirror/fallback
- **Export & Sharing**: `jspdf` for PDF generation, `lz-string` for portable share URLs
- **Testing**: Vitest + React Testing Library + jsdom

## Environment Variables

Configure these in `.env` (or in your hosting provider's Secrets/Environment Variables panel):

```env
GEMINI_API_KEY="your_google_gemini_api_key"
APP_URL="http://localhost:3000"
```

> Never expose `GEMINI_API_KEY` in client-side code or `VITE_*` variables. All Gemini calls run through `/api/ai/*`.

## Local Development

```bash
npm install
npm run dev
```

The Express + Vite middleware server listens on `http://localhost:3000`.

## Testing & Verification

```bash
npm run lint     # TypeScript type-checking
npm test         # Vitest automated test suite
npm run build    # Production Vite + PWA bundle
```

## Deployment (Vercel / Node)

- **Vercel**: `vercel.json` is preconfigured to build `dist/` and route `/api/ai/*` and `/api/health` to `api/ai.ts`. Set `GEMINI_API_KEY` in Vercel Project Settings > Environment Variables.
- **Node / Cloud Run**: Run `npm run build` followed by `NODE_ENV=production npm start` (`tsx server.ts`), exposing port `3000`.
