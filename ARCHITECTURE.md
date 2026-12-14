# System Architecture — AI Startup Studio

## 1. High-Level Overview

AI Startup Studio uses a **React SPA + Server-Side AI Proxy** architecture designed for both single-server Node/Express hosting (`server.ts`) and serverless Vercel deployment (`api/ai.ts`).

```
Browser (React 19 + Context API + PWA Service Worker)
  ├── IndexedDB / localStorage  (Offline-first project & prompt persistence)
  ├── jsPDF                     (Client-side multi-page PDF export)
  ├── lz-string                 (Self-contained compressed share URLs)
  └── fetch("/api/ai/*") ──► Express (server.ts) OR Vercel Function (api/ai.ts)
                               └── server/geminiService.ts (@google/genai)
                                     └── Google Gemini API (gemini-4-hydrogen)
```

## 2. Directory Structure

- `server.ts`: Express server hosting `/api/health`, `/api/ai/*`, `/api/share/*`, and Vite middlewares in development (or `dist/` in production).
- `server/geminiService.ts`: Reusable server-side Gemini SDK client with structured `responseSchema` definitions, exponential backoff retries, SVG sanitization, and explicit error classification.
- `api/ai.ts` & `vercel.json`: Vercel serverless adapter reusing `server/geminiService.ts`.
- `src/types/startup.ts`: Canonical domain types for projects, concepts, branding, market research, Business Model Canvas, launch roadmaps, and prompts.
- `src/context/StudioContext.tsx`: Global state management, auto-saving, theme toggling, URL share hydration, and CRUD actions.
- `src/services/`:
  - `aiClient.ts`: Typed HTTP client with offline detection and structured `AIClientError` handling.
  - `storage.ts`: Asynchronous IndexedDB storage with automatic `localStorage` fallback.
  - `pdfExport.ts`: Multi-page document builder using `jsPDF`.
  - `shareService.ts`: Compressed URL links, server snapshot API, and JSON export/import.
- `src/pages/`: Lazy-loaded workspace modules (`DashboardPage`, `IdeaGeneratorPage`, `BrandingPage`, `MarketResearchPage`, `BusinessCanvasPage`, `LaunchPlannerPage`, `PresentationPage`, `PromptLibraryPage`, `SharedProjectPage`).
- `src/components/`: Reusable shell and UI primitives (`Sidebar`, `TopBar`, `OfflineBanner`, `PWAInstallButton`, `AIErrorBanner`, `ActiveProjectBanner`, `ShareModal`, `NewStartupModal`, `ErrorBoundary`).

## 3. Security & AI Integrity

- **API Key Isolation**: `GEMINI_API_KEY` is read exclusively from `process.env.GEMINI_API_KEY` on the server.
- **No Mock Fallbacks**: If the key is absent or invalid, the backend returns HTTP `503`/`403` with actionable setup guidance rendered by `AIErrorBanner`.
- **Structured JSON Outputs**: Every Gemini request enforces `responseMimeType: "application/json"` with explicit `Type.*` `responseSchema` declarations.
- **SVG Sanitization**: Generated SVG brand marks are stripped of `<script>` tags and inline event attributes before rendering.

## 4. Offline & Sharing Architecture

- **Offline Mode**: `vite-plugin-pwa` precaches the app shell and fonts. Saved projects and custom prompts remain accessible and editable offline via IndexedDB/`localStorage`. Live AI endpoints guard against `navigator.onLine === false` and inform the user clearly.
- **Cross-Device Sharing**: Portable share links encode the project snapshot directly into `?share=<lz-string>` so links work across devices without requiring an external database. Server-backed `/api/share/:id` and `.json` export/import provide additional sharing paths.
