import React from 'react';
import { ArrowLeft, CopyPlus, FileDown } from 'lucide-react';
import { useStudio } from '../context/StudioContext';
import { exportStartupPlanPdf } from '../services/pdfExport';
import type { CanvasBlockKey } from '../types/startup';

const CANVAS_TITLES: Array<{ key: CanvasBlockKey; title: string }> = [
  { key: 'keyPartners', title: 'Key Partners' },
  { key: 'keyActivities', title: 'Key Activities' },
  { key: 'keyResources', title: 'Key Resources' },
  { key: 'valuePropositions', title: 'Value Propositions' },
  { key: 'customerRelationships', title: 'Customer Relationships' },
  { key: 'channels', title: 'Channels' },
  { key: 'customerSegments', title: 'Customer Segments' },
  { key: 'costStructure', title: 'Cost Structure' },
  { key: 'revenueStreams', title: 'Revenue Streams' },
];

export const SharedProjectPage: React.FC = () => {
  const { sharedProject, sharedError, exitSharedView, cloneSharedProject } = useStudio();

  if (sharedError || !sharedProject) {
    return (
      <div className="mx-auto max-w-xl rounded-xl border border-slate-200 bg-white p-8 text-center dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
          Shared Project Unavailable
        </h2>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
          {sharedError || 'No shared startup snapshot could be decoded from this link.'}
        </p>
        <button
          type="button"
          onClick={exitSharedView}
          className="mt-5 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-xs font-medium text-white hover:bg-blue-700"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Return to My Workspace
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <div>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
            Read-Only Shared Startup Plan · {sharedProject.industry}
          </p>
          <h2 className="mt-1 text-xl font-bold text-slate-900 dark:text-slate-100">
            {sharedProject.name}
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            {sharedProject.concept.shortDescription}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={exitSharedView}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Workspace
          </button>
          <button
            type="button"
            onClick={() => exportStartupPlanPdf(sharedProject)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <FileDown className="h-3.5 w-3.5" />
            Export PDF
          </button>
          <button
            type="button"
            onClick={cloneSharedProject}
            className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-xs font-medium text-white hover:bg-blue-700"
          >
            <CopyPlus className="h-3.5 w-3.5" />
            Clone to My Workspace
          </button>
        </div>
      </div>

      {/* Concept Summary */}
      <section className="grid gap-4 md:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            Problem Statement
          </h3>
          <p className="mt-2 text-sm text-slate-800 dark:text-slate-200">
            {sharedProject.concept.problemStatement}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            Proposed Solution
          </h3>
          <p className="mt-2 text-sm text-slate-800 dark:text-slate-200">
            {sharedProject.concept.proposedSolution}
          </p>
        </div>
      </section>

      {sharedProject.branding && (
        <section className="rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Brand Identity
          </h3>
          <p className="mt-2 text-sm text-slate-700 dark:text-slate-300">
            {sharedProject.branding.mission}
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            {sharedProject.branding.colorPalette.map((c, idx) => (
              <div
                key={idx}
                className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-1.5 text-xs dark:border-slate-700"
              >
                <span
                  className="h-4 w-4 rounded"
                  style={{ backgroundColor: c.hex }}
                />
                <span className="font-medium text-slate-800 dark:text-slate-200">{c.name}</span>
                <span className="font-mono text-slate-500">{c.hex}</span>
              </div>
            ))}
          </div>
        </section>
      )}

      {sharedProject.businessCanvas && (
        <section className="space-y-3">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Business Model Canvas
          </h3>
          <div className="grid gap-3 sm:grid-cols-3">
            {CANVAS_TITLES.map(({ key, title }) => (
              <div
                key={key}
                className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
              >
                <h4 className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                  {title}
                </h4>
                <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-slate-600 dark:text-slate-300">
                  {sharedProject.businessCanvas?.[key].map((item, i) => (
                    <li key={i}>{item}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      )}

      {sharedProject.launchPlan && (
        <section className="space-y-3">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Launch Roadmap
          </h3>
          <div className="grid gap-3 md:grid-cols-2">
            {sharedProject.launchPlan.phases.map((phase) => (
              <div
                key={phase.id}
                className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900"
              >
                <p className="text-xs text-slate-500 dark:text-slate-400">{phase.timeframe}</p>
                <h4 className="mt-0.5 text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {phase.phaseName}
                </h4>
                <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-slate-600 dark:text-slate-300">
                  {phase.tasks.map((t) => (
                    <li key={t.id}>{t.title}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
