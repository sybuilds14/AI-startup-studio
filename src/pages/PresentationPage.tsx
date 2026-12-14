import React, { useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  FileDown,
  Maximize2,
  Minimize2,
} from 'lucide-react';
import { ActiveProjectBanner } from '../components/ActiveProjectBanner';
import { useStudio } from '../context/StudioContext';
import { exportStartupPlanPdf } from '../services/pdfExport';

export const PresentationPage: React.FC = () => {
  const { activeProject } = useStudio();
  const [slideIndex, setSlideIndex] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const deckRef = useRef<HTMLDivElement>(null);

  const totalSlides = 10;

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') {
        setSlideIndex((prev) => Math.min(totalSlides - 1, prev + 1));
      } else if (e.key === 'ArrowLeft') {
        setSlideIndex((prev) => Math.max(0, prev - 1));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const toggleFullscreen = async () => {
    if (!deckRef.current) return;
    if (!document.fullscreenElement) {
      await deckRef.current.requestFullscreen?.();
    } else {
      await document.exitFullscreen?.();
    }
  };

  if (!activeProject) {
    return <ActiveProjectBanner moduleTitle="Presentation Mode" />;
  }

  const p = activeProject;

  const slides = [
    {
      title: 'Startup Introduction',
      kicker: `${p.industry} · Slide 01`,
      content: (
        <div className="space-y-6">
          <div>
            <h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl dark:text-slate-100">
              {p.name}
            </h2>
            <p className="mt-3 max-w-3xl text-lg text-slate-600 dark:text-slate-300">
              {p.concept.shortDescription}
            </p>
          </div>
          {p.branding?.taglines?.[0] && (
            <p className="text-base font-medium text-blue-600 dark:text-blue-400">
              &ldquo;{p.branding.taglines[0]}&rdquo;
            </p>
          )}
          <div className="grid gap-4 pt-2 sm:grid-cols-3">
            <div className="rounded-lg border border-slate-200 p-4 dark:border-slate-800">
              <p className="text-xs text-slate-500 dark:text-slate-400">Industry</p>
              <p className="mt-1 text-sm font-semibold text-slate-900 dark:text-slate-100">
                {p.industry}
              </p>
            </div>
            <div className="rounded-lg border border-slate-200 p-4 dark:border-slate-800">
              <p className="text-xs text-slate-500 dark:text-slate-400">Unique Value Proposition</p>
              <p className="mt-1 text-sm font-medium text-slate-800 dark:text-slate-200">
                {p.concept.uniqueValueProposition}
              </p>
            </div>
            <div className="rounded-lg border border-slate-200 p-4 dark:border-slate-800">
              <p className="text-xs text-slate-500 dark:text-slate-400">Stage</p>
              <p className="mt-1 text-sm font-semibold text-slate-900 dark:text-slate-100">
                {p.concept.budgetRange || 'Early Venture'}
              </p>
            </div>
          </div>
        </div>
      ),
    },
    {
      title: 'Problem Statement',
      kicker: 'The Pain Point · Slide 02',
      content: (
        <div className="space-y-6">
          <p className="max-w-3xl text-xl leading-relaxed text-slate-800 dark:text-slate-200">
            {p.concept.problemStatement}
          </p>
          {p.marketResearch?.painPoints && (
            <div className="grid gap-3 sm:grid-cols-2">
              {p.marketResearch.painPoints.slice(0, 4).map((pain, idx) => (
                <div
                  key={idx}
                  className="rounded-lg border border-slate-200 p-4 text-sm text-slate-700 dark:border-slate-800 dark:text-slate-300"
                >
                  {pain}
                </div>
              ))}
            </div>
          )}
        </div>
      ),
    },
    {
      title: 'Proposed Solution',
      kicker: 'Product Architecture · Slide 03',
      content: (
        <div className="space-y-6">
          <p className="max-w-3xl text-xl leading-relaxed text-slate-800 dark:text-slate-200">
            {p.concept.proposedSolution}
          </p>
          <div>
            <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Key Capabilities
            </h3>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              {p.concept.keyFeatures.map((feat, idx) => (
                <div
                  key={idx}
                  className="rounded-lg border border-slate-200 p-4 text-sm font-medium text-slate-800 dark:border-slate-800 dark:text-slate-200"
                >
                  {feat}
                </div>
              ))}
            </div>
          </div>
        </div>
      ),
    },
    {
      title: 'Market Opportunity',
      kicker: 'Industry & Timing · Slide 04',
      content: (
        <div className="space-y-5">
          {p.marketResearch ? (
            <>
              <p className="text-base leading-relaxed text-slate-700 dark:text-slate-300">
                {p.marketResearch.industryOverview}
              </p>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-lg border border-slate-200 p-4 dark:border-slate-800">
                  <h4 className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    Market Opportunities
                  </h4>
                  <ul className="mt-2 list-disc space-y-1.5 pl-4 text-sm text-slate-700 dark:text-slate-300">
                    {p.marketResearch.marketOpportunities.slice(0, 4).map((o, i) => (
                      <li key={i}>{o}</li>
                    ))}
                  </ul>
                </div>
                <div className="rounded-lg border border-slate-200 p-4 dark:border-slate-800">
                  <h4 className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                    Industry Trends
                  </h4>
                  <ul className="mt-2 list-disc space-y-1.5 pl-4 text-sm text-slate-700 dark:text-slate-300">
                    {p.marketResearch.industryTrends.slice(0, 4).map((t, i) => (
                      <li key={i}>{t}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </>
          ) : (
            <p className="text-sm text-slate-500 dark:text-slate-400">
              Generate Market Research in the studio to populate industry trends and market opportunities on this slide.
            </p>
          )}
        </div>
      ),
    },
    {
      title: 'Target Audience',
      kicker: 'Customer Segments · Slide 05',
      content: (
        <div className="space-y-5">
          <p className="text-lg text-slate-800 dark:text-slate-200">
            {p.marketResearch?.targetMarketSummary || p.concept.targetAudience}
          </p>
          {p.marketResearch?.customerSegments && (
            <div className="grid gap-3 md:grid-cols-3">
              {p.marketResearch.customerSegments.slice(0, 3).map((seg, idx) => (
                <div
                  key={idx}
                  className="rounded-lg border border-slate-200 p-4 dark:border-slate-800"
                >
                  <p className="font-mono text-xs font-semibold text-blue-600 tabular-nums dark:text-blue-400">
                    Priority {seg.priorityScore}/100
                  </p>
                  <h4 className="mt-1 text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {seg.segment}
                  </h4>
                  <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-300">
                    {seg.description}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      ),
    },
    {
      title: 'Branding & Visual Identity',
      kicker: 'Brand System · Slide 06',
      content: p.branding ? (
        <div className="space-y-5">
          <div className="grid gap-4 md:grid-cols-2">
            <div className="rounded-lg border border-slate-200 p-4 dark:border-slate-800">
              <p className="text-xs text-slate-500 dark:text-slate-400">Mission &amp; Positioning</p>
              <p className="mt-1.5 text-sm text-slate-800 dark:text-slate-200">
                {p.branding.mission}
              </p>
              <p className="mt-2 text-xs text-slate-600 dark:text-slate-400">
                {p.branding.positioning}
              </p>
            </div>
            <div className="flex items-center gap-4 rounded-lg border border-slate-200 p-4 dark:border-slate-800">
              {p.branding.logoConcepts[0] && (
                <div
                  className="h-20 w-20 shrink-0 rounded-lg border border-slate-200 bg-slate-50 p-2 [&>svg]:h-full [&>svg]:w-full dark:border-slate-700 dark:bg-slate-800"
                  dangerouslySetInnerHTML={{ __html: p.branding.logoConcepts[0].svgMarkup }}
                />
              )}
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400">Typography &amp; Tone</p>
                <p className="mt-1 text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {p.branding.typography.headingFont} / {p.branding.typography.bodyFont}
                </p>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                  {p.branding.personality.join(' · ')}
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-5 gap-2">
            {p.branding.colorPalette.map((c, idx) => (
              <div
                key={idx}
                className="overflow-hidden rounded-lg border border-slate-200 dark:border-slate-800"
              >
                <div className="h-12 w-full" style={{ backgroundColor: c.hex }} />
                <div className="p-2">
                  <p className="truncate text-xs font-medium text-slate-900 dark:text-slate-100">
                    {c.name}
                  </p>
                  <p className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                    {c.hex}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Generate Branding Identity to preview your mission, color swatches, and SVG logo mark here.
        </p>
      ),
    },
    {
      title: 'Business Model Canvas',
      kicker: 'Operating Mechanics · Slide 07',
      content: p.businessCanvas ? (
        <div className="grid gap-3 sm:grid-cols-3">
          {(
            [
              ['Value Propositions', p.businessCanvas.valuePropositions],
              ['Key Activities', p.businessCanvas.keyActivities],
              ['Key Resources', p.businessCanvas.keyResources],
              ['Channels', p.businessCanvas.channels],
              ['Customer Relationships', p.businessCanvas.customerRelationships],
              ['Key Partners', p.businessCanvas.keyPartners],
            ] as const
          ).map(([label, items]) => (
            <div
              key={label}
              className="rounded-lg border border-slate-200 p-3.5 dark:border-slate-800"
            >
              <h4 className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                {label}
              </h4>
              <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-slate-600 dark:text-slate-300">
                {items.slice(0, 3).map((it, i) => (
                  <li key={i}>{it}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Generate or populate the Business Model Canvas to display core operating blocks.
        </p>
      ),
    },
    {
      title: 'Revenue Strategy',
      kicker: 'Monetization & Economics · Slide 08',
      content: (
        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-lg border border-slate-200 p-4 dark:border-slate-800">
            <h4 className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Revenue Streams
            </h4>
            <ul className="mt-2 list-disc space-y-2 pl-4 text-sm text-slate-800 dark:text-slate-200">
              {(p.businessCanvas?.revenueStreams?.length
                ? p.businessCanvas.revenueStreams
                : p.concept.revenueOpportunities
              ).map((r, i) => (
                <li key={i}>{r}</li>
              ))}
            </ul>
          </div>
          <div className="rounded-lg border border-slate-200 p-4 dark:border-slate-800">
            <h4 className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Cost Structure &amp; Budget Notes
            </h4>
            <ul className="mt-2 list-disc space-y-2 pl-4 text-sm text-slate-800 dark:text-slate-200">
              {(p.businessCanvas?.costStructure?.length
                ? p.businessCanvas.costStructure
                : p.launchPlan?.budgetConsiderations || ['Lean engineering and GTM acquisition']
              ).map((c, i) => (
                <li key={i}>{c}</li>
              ))}
            </ul>
          </div>
        </div>
      ),
    },
    {
      title: 'Launch Roadmap',
      kicker: 'Execution Phases · Slide 09',
      content: p.launchPlan ? (
        <div className="grid gap-3 md:grid-cols-5">
          {p.launchPlan.phases.map((phase, idx) => (
            <div
              key={phase.id}
              className="rounded-lg border border-slate-200 p-3.5 dark:border-slate-800"
            >
              <p className="font-mono text-xs text-blue-600 tabular-nums dark:text-blue-400">
                0{idx + 1} · {phase.timeframe}
              </p>
              <h4 className="mt-1 text-xs font-semibold text-slate-900 dark:text-slate-100">
                {phase.phaseName}
              </h4>
              <ul className="mt-2 list-disc space-y-1 pl-3.5 text-[11px] text-slate-600 dark:text-slate-300">
                {phase.tasks.slice(0, 3).map((t) => (
                  <li key={t.id}>{t.title}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Generate a Launch Plan to display the 5-phase go-to-market timeline.
        </p>
      ),
    },
    {
      title: 'Future Opportunities',
      kicker: 'Long-Term Expansion · Slide 10',
      content: (
        <div className="grid gap-4 md:grid-cols-2">
          <div className="rounded-lg border border-slate-200 p-4 dark:border-slate-800">
            <h4 className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Growth Horizons
            </h4>
            <ul className="mt-2 list-disc space-y-2 pl-4 text-sm text-slate-800 dark:text-slate-200">
              {(
                p.marketResearch?.growthOpportunities ||
                p.launchPlan?.growthStrategy || [
                  'Expand into adjacent customer segments after initial wedge validation',
                  'Introduce ecosystem integrations and team collaboration workflows',
                ]
              ).map((g, i) => (
                <li key={i}>{g}</li>
              ))}
            </ul>
          </div>
          <div className="rounded-lg border border-slate-200 p-4 dark:border-slate-800">
            <h4 className="text-xs font-semibold text-slate-500 dark:text-slate-400">
              Key Risks to Mitigate
            </h4>
            <ul className="mt-2 list-disc space-y-2 pl-4 text-sm text-slate-800 dark:text-slate-200">
              {(p.marketResearch?.potentialRisks || p.concept.potentialChallenges).map((r, i) => (
                <li key={i}>{r}</li>
              ))}
            </ul>
          </div>
        </div>
      ),
    },
  ];

  const current = slides[slideIndex];

  return (
    <div className="space-y-6">
      <ActiveProjectBanner moduleTitle="Presentation Mode" />

      <div
        ref={deckRef}
        className={`flex flex-col justify-between rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900 ${
          isFullscreen ? 'h-screen p-8' : 'min-h-[540px] p-6 lg:p-8'
        }`}
      >
        {/* Top Deck Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4 dark:border-slate-800">
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {current.kicker}
            </p>
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
              {current.title}
            </h2>
          </div>

          <div className="flex items-center gap-2">
            <span className="font-mono text-xs text-slate-500 tabular-nums dark:text-slate-400">
              {String(slideIndex + 1).padStart(2, '0')} / {totalSlides}
            </span>
            <button
              type="button"
              onClick={() => exportStartupPlanPdf(p)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <FileDown className="h-3.5 w-3.5" />
              Export PDF
            </button>
            <button
              type="button"
              onClick={() => void toggleFullscreen()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              {isFullscreen ? (
                <>
                  <Minimize2 className="h-3.5 w-3.5" />
                  Exit Fullscreen
                </>
              ) : (
                <>
                  <Maximize2 className="h-3.5 w-3.5" />
                  Fullscreen
                </>
              )}
            </button>
          </div>
        </div>

        {/* Slide Body */}
        <div className="my-auto py-8">{current.content}</div>

        {/* Slide Navigation Footer */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-100 pt-4 dark:border-slate-800">
          <div className="flex flex-wrap items-center gap-1">
            {slides.map((s, idx) => (
              <button
                key={s.title}
                type="button"
                onClick={() => setSlideIndex(idx)}
                title={s.title}
                className={`rounded-md px-2 py-1 font-mono text-xs tabular-nums transition-colors ${
                  idx === slideIndex
                    ? 'bg-blue-600 font-semibold text-white'
                    : 'text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800'
                }`}
              >
                {idx + 1}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={slideIndex === 0}
              onClick={() => setSlideIndex((i) => Math.max(0, i - 1))}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <ChevronLeft className="h-4 w-4" />
              Previous
            </button>
            <button
              type="button"
              disabled={slideIndex === totalSlides - 1}
              onClick={() => setSlideIndex((i) => Math.min(totalSlides - 1, i + 1))}
              className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-slate-800 disabled:opacity-40 dark:bg-blue-600 dark:hover:bg-blue-700"
            >
              Next
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
