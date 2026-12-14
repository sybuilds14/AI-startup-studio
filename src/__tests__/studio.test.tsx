import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import App from '../App';
import { AIClientError, requestStartupIdeas } from '../services/aiClient';
import { buildStartupPlanPdf } from '../services/pdfExport';
import {
  decodeProjectShareToken,
  encodeProjectShareUrl,
  parseImportedProjectJson,
} from '../services/shareService';
import type { StartupProject } from '../types/startup';

const SAMPLE_PROJECT: StartupProject = {
  id: 'proj-test-1',
  name: 'PulseGrid',
  industry: 'CleanTech',
  status: 'launch_ready',
  createdAt: '2026-02-01T10:00:00.000Z',
  updatedAt: '2026-02-02T10:00:00.000Z',
  concept: {
    id: 'concept-1',
    name: 'PulseGrid',
    shortDescription: 'Automated microgrid energy balancing for campus buildings.',
    problemStatement: 'Campus facilities waste peak electricity due to static HVAC schedules.',
    proposedSolution: 'Predict occupancy and shift thermal loads automatically.',
    targetAudience: 'University facility directors',
    uniqueValueProposition: 'Cuts peak demand charges without hardware retrofits.',
    revenueOpportunities: ['Annual SaaS license per campus building'],
    keyFeatures: ['Peak load forecasting', 'Automated BMS alerts'],
    potentialChallenges: ['Legacy BMS protocol diversity'],
  },
  branding: {
    nameSuggestions: ['PulseGrid', 'VoltWise'],
    taglines: ['Smarter campus energy, zero retrofit.'],
    personality: ['Analytical', 'Reliable'],
    mission: 'Eliminate avoidable building energy waste.',
    vision: 'Autonomous net-zero campuses.',
    positioning: 'Software-first energy intelligence for university facilities.',
    colorPalette: [{ name: 'Cobalt', hex: '#2563EB', role: 'Primary' }],
    typography: {
      headingFont: 'Plus Jakarta Sans',
      bodyFont: 'DM Sans',
      rationale: 'High legibility for operational dashboards.',
    },
    logoDirection: 'Geometric grid pulse mark.',
    logoConcepts: [
      {
        id: 'logo-1',
        title: 'Grid Pulse',
        style: 'Geometric',
        rationale: 'Clean signal wave inside a square frame.',
        svgMarkup:
          '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><rect width="120" height="120" fill="#0F172A"/></svg>',
      },
    ],
    updatedAt: '2026-02-02T10:00:00.000Z',
  },
  marketResearch: {
    disclaimer: 'AI planning assumptions.',
    industryOverview: 'Campus decarbonization is accelerating.',
    targetMarketSummary: 'Mid-to-large universities with high utility spend.',
    customerSegments: [
      {
        segment: 'Public Universities',
        description: 'Multi-building campuses with sustainability mandates.',
        priorityScore: 88,
        willingnessToPay: 'High',
      },
    ],
    painPoints: ['Unpredictable peak utility surcharges'],
    competitorAnalysis: [
      {
        archetypeOrExample: 'Legacy BMS Vendors',
        offering: 'On-prem hardware controls',
        strengths: 'Deep hardware integration',
        gaps: 'Poor forecasting UX',
        differentiationNote: 'Zero-hardware cloud optimization',
      },
    ],
    marketOpportunities: ['Campus sustainability grants'],
    industryTrends: ['Electrification of campus heating'],
    swot: {
      strengths: ['Fast software deployment'],
      weaknesses: ['New vendor trust hurdle'],
      opportunities: ['State energy efficiency rebates'],
      threats: ['Slow procurement cycles'],
    },
    potentialRisks: ['Long academic budget cycles'],
    growthOpportunities: ['Hospital and municipal portfolios'],
    updatedAt: '2026-02-02T10:00:00.000Z',
  },
  businessCanvas: {
    keyPartners: ['Utility demand-response aggregators'],
    keyActivities: ['Forecasting model calibration'],
    keyResources: ['Building telemetry pipelines'],
    valuePropositions: ['Peak demand cost reduction'],
    customerRelationships: ['Dedicated onboarding engineer'],
    channels: ['Higher-ed sustainability conferences'],
    customerSegments: ['University facility operations'],
    costStructure: ['Cloud compute and engineering'],
    revenueStreams: ['Per-building annual SaaS subscription'],
    updatedAt: '2026-02-02T10:00:00.000Z',
  },
  launchPlan: {
    executiveSummary: 'Pilot on 3 campus buildings in 90 days.',
    marketingStrategy: ['Publish campus utility case studies'],
    customerAcquisition: ['Partner with campus sustainability offices'],
    budgetConsiderations: ['Keep pilot CAC below $1,500'],
    launchTimelineSummary: '12 weeks from pilot to campus-wide rollout',
    growthStrategy: ['Expand across regional university systems'],
    phases: [
      {
        id: 'phase-1',
        phaseName: 'Research and Validation',
        objective: 'Validate peak tariff savings with 3 facility directors',
        timeframe: 'Weeks 1-2',
        tasks: [
          {
            id: 'task-1',
            title: 'Interview 5 university energy managers',
            ownerRole: 'Founder',
            timeframe: 'Week 1',
            completed: false,
          },
        ],
      },
    ],
    updatedAt: '2026-02-02T10:00:00.000Z',
  },
};

describe('AI Startup Studio Core Flows', () => {
  it('creates, persists, renames, and deletes a startup project', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      json: async () => ({ status: 'ok', aiConfigured: true }),
    } as Response);

    render(<App />);

    // Wait for initial hydration and lazy dashboard chunk
    const newBtn = await screen.findByRole(
      'button',
      { name: /create new startup/i },
      { timeout: 4000 }
    );
    fireEvent.click(newBtn);

    fireEvent.change(screen.getByLabelText(/startup name/i), {
      target: { value: 'LedgerPilot' },
    });
    fireEvent.change(screen.getByLabelText(/concept summary/i), {
      target: { value: 'Automated invoice reconciliation for clinics.' },
    });
    fireEvent.click(screen.getByRole('button', { name: /create project/i }));

    // Navigates to branding with active startup banner
    const activeInstances = await screen.findAllByText('LedgerPilot', {}, { timeout: 4000 });
    expect(activeInstances.length).toBeGreaterThanOrEqual(1);

    // Navigate back to Dashboard
    fireEvent.click(screen.getByRole('button', { name: /^dashboard$/i }));
    const dashInstances = await screen.findAllByText('LedgerPilot', {}, { timeout: 4000 });
    expect(dashInstances.length).toBeGreaterThanOrEqual(1);

    // Verify localStorage persistence
    await waitFor(() => {
      const saved = localStorage.getItem('ai_startup_studio_projects_v1');
      expect(saved).toContain('LedgerPilot');
    });

    // Rename project
    fireEvent.click(screen.getByRole('button', { name: /rename ledgerpilot/i }));
    const renameInput = screen.getByDisplayValue('LedgerPilot');
    fireEvent.change(renameInput, { target: { value: 'LedgerPilot Pro' } });
    fireEvent.click(screen.getByRole('button', { name: /confirm rename/i }));

    const renamedInstances = await screen.findAllByText('LedgerPilot Pro', {}, { timeout: 4000 });
    expect(renamedInstances.length).toBeGreaterThanOrEqual(1);

    // Delete project
    fireEvent.click(screen.getByRole('button', { name: /delete ledgerpilot pro/i }));
    fireEvent.click(screen.getByRole('button', { name: /^confirm$/i }));

    await waitFor(() => {
      expect(screen.queryByText('LedgerPilot Pro')).not.toBeInTheDocument();
    });
  });

  it('allows interactive editing on the Business Model Canvas and toggling milestones in Launch Planner', async () => {
    localStorage.setItem(
      'ai_startup_studio_projects_v1',
      JSON.stringify([SAMPLE_PROJECT])
    );
    localStorage.setItem('ai_startup_studio_active_project', SAMPLE_PROJECT.id);

    vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      json: async () => ({ status: 'ok', aiConfigured: true }),
    } as Response);

    render(<App />);

    // Open Business Canvas module
    const canvasNav = await screen.findByRole('button', { name: /^business canvas$/i });
    fireEvent.click(canvasNav);

    expect(
      await screen.findByText('Peak demand cost reduction', {}, { timeout: 4000 })
    ).toBeInTheDocument();

    // Add item to Key Partners
    fireEvent.click(screen.getByRole('button', { name: /add item to key partners/i }));
    const addInput = screen.getByPlaceholderText(/add custom entry/i);
    fireEvent.change(addInput, { target: { value: 'Regional Electrical Contractors' } });
    fireEvent.click(screen.getByRole('button', { name: /^add$/i }));

    expect(await screen.findByText('Regional Electrical Contractors')).toBeInTheDocument();

    // Open Launch Planner and toggle milestone
    fireEvent.click(screen.getByRole('button', { name: /^launch planner$/i }));
    const taskBtn = await screen.findByRole(
      'button',
      { name: /^interview 5 university energy managers/i },
      { timeout: 4000 }
    );
    fireEvent.click(taskBtn);

    expect(await screen.findByText(/1 \/ 1 tasks \(100%\)/i)).toBeInTheDocument();
  });

  it('surfaces real AI service errors instead of mock fallback data', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: false,
      status: 503,
      json: async () => ({
        error: 'GEMINI_API_KEY is not configured on the server.',
        code: 'API_KEY_MISSING',
      }),
    } as Response);

    await expect(
      requestStartupIdeas({
        industry: 'EdTech',
        problem: 'Lab grading delays',
        targetAudience: 'Universities',
        currency: 'USD',
        budgetAmount: 5000,
        budgetRange: '$5,000 (USD)',
        preferences: 'SaaS',
        additionalInstructions: '',
        count: 2,
      })
    ).rejects.toMatchObject({
      name: 'AIClientError',
      code: 'API_KEY_MISSING',
      isMissingKey: true,
    } satisfies Partial<AIClientError>);
  });

  it('supports global currency selection and submits exact budget value to Idea Generator', async () => {
    const fetchMock = vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
      const url = typeof input === 'string' ? input : input.toString();
      if (url.includes('/api/ai/ideas')) {
        const body = JSON.parse(String(init?.body || '{}'));
        expect(body.currency).toBe('INR');
        expect(body.budgetAmount).toBe(150000);
        return {
          ok: true,
          json: async () => ({
            ideas: [
              {
                id: 'idea-inr-1',
                name: 'CampusBazaar',
                shortDescription: 'Hyperlocal student textbook exchange.',
                problemStatement: 'Students overpay for single-semester textbooks.',
                proposedSolution: 'Peer-to-peer verified campus rental marketplace.',
                targetAudience: 'College students in tier-1 and tier-2 cities',
                uniqueValueProposition: 'Zero warehouse overhead under INR 150,000 budget.',
                revenueOpportunities: ['5% escrow convenience fee'],
                keyFeatures: ['Campus ID verification', 'UPI checkout'],
                potentialChallenges: ['Semester-start demand spikes'],
                industry: 'EdTech',
                budgetRange: body.budgetRange,
              },
            ],
          }),
        } as Response;
      }
      return {
        ok: true,
        json: async () => ({ status: 'ok', aiConfigured: true }),
      } as Response;
    });

    render(<App />);

    fireEvent.click(await screen.findByRole('button', { name: /^idea generator$/i }));
    const currencySelect = await screen.findByLabelText(/currency \(global\)/i, {}, { timeout: 4000 });
    fireEvent.change(currencySelect, { target: { value: 'INR' } });

    const budgetInput = screen.getByLabelText(/starting budget value/i);
    fireEvent.change(budgetInput, { target: { value: '150000' } });

    fireEvent.click(screen.getByRole('button', { name: /generate startup concepts/i }));

    expect(await screen.findByText('CampusBazaar')).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/ai/ideas',
      expect.objectContaining({ method: 'POST' })
    );
  });

  it('exports a multi-page PDF containing actual project content', () => {
    const doc = buildStartupPlanPdf(SAMPLE_PROJECT);
    expect(doc.getNumberOfPages()).toBeGreaterThanOrEqual(2);
    const pdfBytes = doc.output('arraybuffer');
    expect(pdfBytes.byteLength).toBeGreaterThan(1500);
  });

  it('encodes and decodes portable shareable URLs and validates JSON imports', () => {
    const url = encodeProjectShareUrl(SAMPLE_PROJECT);
    const token = new URL(url).searchParams.get('share');
    expect(token).toBeTruthy();

    const decoded = decodeProjectShareToken(token!);
    expect(decoded?.name).toBe('PulseGrid');
    expect(decoded?.businessCanvas?.keyPartners).toContain(
      'Utility demand-response aggregators'
    );

    const imported = parseImportedProjectJson(JSON.stringify(SAMPLE_PROJECT));
    expect(imported.name).toBe('PulseGrid');
    expect(imported.id).not.toBe(SAMPLE_PROJECT.id);
  });

  it('navigates Presentation Mode slides and saves custom prompts in Prompt Library', async () => {
    localStorage.setItem(
      'ai_startup_studio_projects_v1',
      JSON.stringify([SAMPLE_PROJECT])
    );
    localStorage.setItem('ai_startup_studio_active_project', SAMPLE_PROJECT.id);

    vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      json: async () => ({ status: 'ok', aiConfigured: true }),
    } as Response);

    render(<App />);

    // Presentation Mode
    fireEvent.click(await screen.findByRole('button', { name: /^pitch deck$/i }));
    expect(await screen.findByText('01 / 10', {}, { timeout: 4000 })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /^next$/i }));
    expect(await screen.findByText('02 / 10')).toBeInTheDocument();
    expect(screen.getByText('Problem Statement')).toBeInTheDocument();

    // Prompt Library
    fireEvent.click(screen.getByRole('button', { name: /^prompt library$/i }));
    fireEvent.click(
      await screen.findByRole('button', { name: /new custom prompt/i }, { timeout: 4000 })
    );

    fireEvent.change(screen.getByLabelText(/prompt title/i), {
      target: { value: 'Campus Sustainability Wedge' },
    });
    fireEvent.change(screen.getByLabelText(/prompt instructions/i), {
      target: { value: 'Focus on university energy procurement workflows.' },
    });
    fireEvent.click(screen.getByRole('button', { name: /^save prompt$/i }));

    expect(await screen.findByText('Campus Sustainability Wedge')).toBeInTheDocument();
  });

  it('recovers gracefully when localStorage is corrupted or /api/ai/ideas returns an incomplete payload', async () => {
    localStorage.setItem('ai_startup_studio_projects_v1', JSON.stringify({ broken: true }));
    localStorage.setItem('ai_startup_studio_ideas_v1', JSON.stringify({ broken: true }));

    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = typeof input === 'string' ? input : input.toString();
      if (url.includes('/api/ai/ideas')) {
        return {
          ok: true,
          status: 200,
          text: async () => JSON.stringify({}),
          json: async () => ({}),
        } as Response;
      }
      return {
        ok: true,
        status: 200,
        json: async () => ({ status: 'ok', aiConfigured: true }),
      } as Response;
    });

    render(<App />);

    fireEvent.click(await screen.findByRole('button', { name: /^idea generator$/i }));
    const generateBtn = await screen.findByRole(
      'button',
      { name: /generate startup concepts/i },
      { timeout: 4000 }
    );
    fireEvent.click(generateBtn);

    expect(
      await screen.findByText(/did not include a valid list of startup ideas/i)
    ).toBeInTheDocument();
  });
});
