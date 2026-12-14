import type { PromptTemplate } from '../types/startup';

export const DEFAULT_PROMPT_TEMPLATES: PromptTemplate[] = [
  {
    id: 'prompt-idea-b2b-workflow',
    title: 'B2B Workflow Automation Wedge',
    category: 'Startup Idea Generation',
    targetModule: 'idea-generator',
    description: 'Uncover repetitive manual spreadsheet workflows ready for lightweight AI automation.',
    promptText:
      'Focus on small-to-midsize operations teams still coordinating compliance, invoicing, or vendor onboarding through spreadsheets and email. Prioritize fast time-to-value under 14 days and clear ROI.',
    createdAt: '2026-01-10T09:00:00.000Z',
  },
  {
    id: 'prompt-idea-climate-campus',
    title: 'Campus & Local Sustainability Marketplace',
    category: 'Startup Idea Generation',
    targetModule: 'idea-generator',
    description: 'Design a hyper-local circular economy concept viable on a lean student founder budget.',
    promptText:
      'Design a low-CAC startup tailored for university ecosystems or dense urban neighborhoods that reduces waste, lowers student expenses, and can launch an MVP within 6 weeks using zero custom hardware.',
    createdAt: '2026-01-10T09:00:00.000Z',
  },
  {
    id: 'prompt-brand-minimal-trust',
    title: 'Minimalist Institutional Trust Identity',
    category: 'Branding',
    targetModule: 'branding',
    description: 'Generate an authoritative, calm brand system suited for fintech, health, or enterprise SaaS.',
    promptText:
      'Position the brand with quiet authority, high-contrast editorial typography, restrained neutral surfaces, and one purposeful cobalt or emerald accent. Avoid playful slang or hype claims.',
    createdAt: '2026-01-10T09:00:00.000Z',
  },
  {
    id: 'prompt-market-beachhead',
    title: 'Beachhead Segment & Wedge Analysis',
    category: 'Market Research',
    targetModule: 'market-research',
    description: 'Identify the highest-urgency underserved customer wedge and willingness-to-pay drivers.',
    promptText:
      'Prioritize narrow, acute pain points where buyers currently rely on fragile manual workarounds or expensive legacy consultants. Explicitly separate qualitative assumptions from verifiable metrics.',
    createdAt: '2026-01-10T09:00:00.000Z',
  },
  {
    id: 'prompt-competitor-teardown',
    title: 'Incumbent Blind-Spot Teardown',
    category: 'Competitor Analysis',
    targetModule: 'market-research',
    description: 'Map structural weaknesses of legacy enterprise software and generic horizontal tools.',
    promptText:
      'Analyze why incumbent enterprise tools and horizontal spreadsheets fail modern buyers on onboarding speed, pricing transparency, and mobile-ready workflows. Highlight realistic differentiation wedges.',
    createdAt: '2026-01-10T09:00:00.000Z',
  },
  {
    id: 'prompt-swot-bootstrap',
    title: 'Bootstrapped Early-Stage SWOT Stress Test',
    category: 'SWOT Analysis',
    targetModule: 'market-research',
    description: 'Stress-test founder constraints, distribution risks, and nimble speed advantages.',
    promptText:
      'Evaluate SWOT specifically through the lens of a small founding team with limited capital competing against larger incumbents. Highlight asymmetric speed advantages and key adoption risks.',
    createdAt: '2026-01-10T09:00:00.000Z',
  },
  {
    id: 'prompt-bmc-saas-unit',
    title: 'Product-Led SaaS Unit Economics Canvas',
    category: 'Business Model Canvas',
    targetModule: 'business-canvas',
    description: 'Structure all 9 blocks around self-serve acquisition, low support overhead, and recurring ARR.',
    promptText:
      'Optimize the Business Model Canvas for self-serve onboarding, automated customer education, clear freemium-to-paid upgrade triggers, and high gross margins.',
    createdAt: '2026-01-10T09:00:00.000Z',
  },
  {
    id: 'prompt-revenue-hybrid',
    title: 'Hybrid Subscription + Usage Pricing Model',
    category: 'Revenue Model Generation',
    targetModule: 'business-canvas',
    description: 'Design multi-tier recurring pricing paired with usage or outcome-aligned expansion.',
    promptText:
      'Focus Revenue Streams and Cost Structure on predictable monthly base tiers plus metered usage expansion as customer value scales, keeping COGS transparent.',
    createdAt: '2026-01-10T09:00:00.000Z',
  },
  {
    id: 'prompt-marketing-founder-led',
    title: 'Founder-Led Content & Community GTM',
    category: 'Marketing Strategies',
    targetModule: 'launch-planner',
    description: 'Zero-ad-spend distribution playbook using teardowns, niche communities, and design partners.',
    promptText:
      'Prioritize organic founder-led distribution: 10 design partner interviews, weekly problem-focused case studies, niche Slack/Discord communities, and waitlist referral loops.',
    createdAt: '2026-01-10T09:00:00.000Z',
  },
  {
    id: 'prompt-launch-90day',
    title: '90-Day MVP to Public Launch Sprint',
    category: 'Launch Planning',
    targetModule: 'launch-planner',
    description: 'Sequence validation interviews, beta cohort, Product Hunt / community launch, and retention loops.',
    promptText:
      'Structure the 5 launch phases around a tight 12-week execution sprint: weeks 1-2 customer discovery, weeks 3-6 MVP build, weeks 7-8 closed beta with 15 users, week 9 public launch, weeks 10-12 activation optimization.',
    createdAt: '2026-01-10T09:00:00.000Z',
  },
];
