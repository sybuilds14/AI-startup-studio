export type ProjectStatus = 'draft' | 'researching' | 'model_ready' | 'launch_ready';

export type WorkspaceView =
  | 'dashboard'
  | 'idea-generator'
  | 'branding'
  | 'market-research'
  | 'business-canvas'
  | 'launch-planner'
  | 'presentation'
  | 'prompt-library'
  | 'shared-view';

export interface StartupConcept {
  id: string;
  name: string;
  shortDescription: string;
  problemStatement: string;
  proposedSolution: string;
  targetAudience: string;
  uniqueValueProposition: string;
  revenueOpportunities: string[];
  keyFeatures: string[];
  potentialChallenges: string[];
  industry?: string;
  budgetRange?: string;
  businessModelPreference?: string;
}

export interface BrandColor {
  name: string;
  hex: string;
  role: string;
}

export interface LogoConcept {
  id: string;
  title: string;
  style: string;
  rationale: string;
  svgMarkup: string;
}

export interface BrandingData {
  nameSuggestions: string[];
  taglines: string[];
  personality: string[];
  mission: string;
  vision: string;
  positioning: string;
  colorPalette: BrandColor[];
  typography: {
    headingFont: string;
    bodyFont: string;
    rationale: string;
  };
  logoDirection: string;
  logoConcepts: LogoConcept[];
  updatedAt: string;
}

export interface CustomerSegmentInsight {
  segment: string;
  description: string;
  priorityScore: number; // 1-100 AI-estimated relative priority
  willingnessToPay: string;
}

export interface CompetitorEntry {
  archetypeOrExample: string;
  offering: string;
  strengths: string;
  gaps: string;
  differentiationNote: string;
}

export interface SwotAnalysis {
  strengths: string[];
  weaknesses: string[];
  opportunities: string[];
  threats: string[];
}

export interface MarketResearchData {
  disclaimer: string;
  industryOverview: string;
  targetMarketSummary: string;
  customerSegments: CustomerSegmentInsight[];
  painPoints: string[];
  competitorAnalysis: CompetitorEntry[];
  marketOpportunities: string[];
  industryTrends: string[];
  swot: SwotAnalysis;
  potentialRisks: string[];
  growthOpportunities: string[];
  updatedAt: string;
}

export type CanvasBlockKey =
  | 'keyPartners'
  | 'keyActivities'
  | 'keyResources'
  | 'valuePropositions'
  | 'customerRelationships'
  | 'channels'
  | 'customerSegments'
  | 'costStructure'
  | 'revenueStreams';

export type BusinessModelCanvasData = Record<CanvasBlockKey, string[]> & {
  updatedAt: string;
};

export interface LaunchTask {
  id: string;
  title: string;
  ownerRole: string;
  timeframe: string;
  completed: boolean;
}

export interface LaunchPhase {
  id: string;
  phaseName:
    | 'Research and Validation'
    | 'Planning and Development'
    | 'Pre-launch Preparation'
    | 'Product Launch'
    | 'Post-launch Growth';
  objective: string;
  timeframe: string;
  tasks: LaunchTask[];
}

export interface LaunchPlanData {
  executiveSummary: string;
  marketingStrategy: string[];
  customerAcquisition: string[];
  budgetConsiderations: string[];
  launchTimelineSummary: string;
  growthStrategy: string[];
  phases: LaunchPhase[];
  updatedAt: string;
}

export interface StartupProject {
  id: string;
  name: string;
  industry: string;
  status: ProjectStatus;
  concept: StartupConcept;
  branding: BrandingData | null;
  marketResearch: MarketResearchData | null;
  businessCanvas: BusinessModelCanvasData | null;
  launchPlan: LaunchPlanData | null;
  createdAt: string;
  updatedAt: string;
}

export type PromptCategory =
  | 'Startup Idea Generation'
  | 'Branding'
  | 'Market Research'
  | 'Competitor Analysis'
  | 'SWOT Analysis'
  | 'Business Model Canvas'
  | 'Revenue Model Generation'
  | 'Marketing Strategies'
  | 'Launch Planning';

export interface PromptTemplate {
  id: string;
  title: string;
  category: PromptCategory;
  targetModule: WorkspaceView;
  description: string;
  promptText: string;
  isCustom?: boolean;
  createdAt: string;
}

export interface IdeaGeneratorInput {
  industry: string;
  problem: string;
  targetAudience: string;
  currency: string;
  budgetAmount: number;
  budgetRange: string;
  preferences: string;
  additionalInstructions: string;
  count: number;
}
