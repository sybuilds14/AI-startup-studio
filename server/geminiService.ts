import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import type {
  BrandingData,
  BusinessModelCanvasData,
  CanvasBlockKey,
  IdeaGeneratorInput,
  LaunchPlanData,
  MarketResearchData,
  StartupConcept,
} from '../src/types/startup.ts';

const MODEL_NAME = 'gemini-4-hydrogen';

export class GeminiServiceError extends Error {
  status: number;
  code: string;

  constructor(message: string, status = 500, code = 'AI_ERROR') {
    super(message);
    this.name = 'GeminiServiceError';
    this.status = status;
    this.code = code;
  }
}

function getClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    throw new GeminiServiceError(
      'GEMINI_API_KEY is not configured on the server. Add your Gemini API key in Settings > Secrets (or .env in local/Vercel deployments) and retry.',
      503,
      'API_KEY_MISSING'
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function withRetry<T>(fn: () => Promise<T>, maxRetries = 2): Promise<T> {
  let lastErr: unknown;
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (err: unknown) {
      lastErr = err;
      const msg = err instanceof Error ? err.message : String(err);
      const isTransient =
        msg.includes('429') ||
        msg.includes('503') ||
        msg.includes('500') ||
        msg.includes('UNAVAILABLE') ||
        msg.includes('RESOURCE_EXHAUSTED');
      if (!isTransient || attempt === maxRetries) {
        break;
      }
      await new Promise((resolve) => setTimeout(resolve, 600 * Math.pow(2, attempt)));
    }
  }

  if (lastErr instanceof GeminiServiceError) {
    throw lastErr;
  }
  const message = lastErr instanceof Error ? lastErr.message : 'Unexpected Gemini API error';
  if (message.includes('API_KEY_INVALID') || message.includes('PERMISSION_DENIED') || message.includes('403')) {
    throw new GeminiServiceError(
      'Gemini API authentication failed. Please verify your GEMINI_API_KEY in Settings > Secrets.',
      403,
      'API_KEY_INVALID'
    );
  }
  if (message.includes('RESOURCE_EXHAUSTED') || message.includes('429')) {
    throw new GeminiServiceError(
      'Gemini API rate limit or quota exceeded. Please wait a moment and try again.',
      429,
      'RATE_LIMITED'
    );
  }
  if (message.includes('NOT_FOUND') || message.includes('404')) {
    throw new GeminiServiceError(
      'The configured Gemini model could not be reached. Please check model availability.',
      404,
      'MODEL_NOT_FOUND'
    );
  }
  throw new GeminiServiceError(message, 500, 'AI_GENERATION_FAILED');
}

function parseJsonResponse<T>(rawText: string | undefined, fallbackMsg: string): T {
  if (!rawText) {
    throw new GeminiServiceError(fallbackMsg, 502, 'EMPTY_RESPONSE');
  }
  const cleaned = rawText.trim().replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
  try {
    return JSON.parse(cleaned) as T;
  } catch {
    throw new GeminiServiceError('AI returned malformed structured output. Please retry.', 502, 'INVALID_JSON');
  }
}

export async function generateStartupIdeas(input: IdeaGeneratorInput): Promise<StartupConcept[]> {
  const ai = getClient();
  const count = Math.min(4, Math.max(1, Number(input.count) || 3));

  const budgetText =
    input.budgetRange ||
    (input.budgetAmount ? `${input.budgetAmount} ${input.currency || 'USD'}` : 'Lean bootstrap');

  const prompt = `Generate ${count} distinct, realistic, venture-viable startup concepts tailored specifically to this founder budget and inputs:
- Industry / Sector: ${input.industry}
- Problem to Solve: ${input.problem || 'Identify a high-friction problem within this sector'}
- Target Audience: ${input.targetAudience || 'Define a specific, reachable initial beachhead audience'}
- Available Starting Budget: ${budgetText} (Currency: ${input.currency || 'USD'}, Numeric Value: ${input.budgetAmount ?? 'Not specified'})
- Business Model Preferences: ${input.preferences || 'B2B SaaS or digital-first platform'}
- Additional Instructions: ${input.additionalInstructions || 'None'}

CRITICAL BUDGET & CURRENCY RULE:
- Design each startup concept so its initial MVP scope, technical/operational approach, customer acquisition strategy, and pricing/revenue opportunities are genuinely realistic and feasible for a founder starting with ${budgetText}.
- Express any monetary figures or pricing examples in ${input.currency || 'USD'} rather than defaulting to USD unless USD was selected.
- Keep descriptions crisp, specific, and concise (2-3 sentences max per narrative field, 3-4 bullets per list).`;

  const response = await withRetry(() =>
    ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
      config: {
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        systemInstruction:
          'You are a senior venture architect and startup product strategist. Produce concise, practical, budget-realistic startup concepts in strict JSON format.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING },
              shortDescription: { type: Type.STRING },
              problemStatement: { type: Type.STRING },
              proposedSolution: { type: Type.STRING },
              targetAudience: { type: Type.STRING },
              uniqueValueProposition: { type: Type.STRING },
              revenueOpportunities: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              keyFeatures: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              potentialChallenges: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
            },
            required: [
              'name',
              'shortDescription',
              'problemStatement',
              'proposedSolution',
              'targetAudience',
              'uniqueValueProposition',
              'revenueOpportunities',
              'keyFeatures',
              'potentialChallenges',
            ],
          },
        },
      },
    })
  );

  const parsed = parseJsonResponse<Omit<StartupConcept, 'id'>[]>(
    response.text,
    'Failed to generate startup concepts.'
  );

  if (!Array.isArray(parsed)) {
    throw new GeminiServiceError(
      'AI returned an unexpected format instead of a list of startup concepts. Please retry.',
      502,
      'INVALID_RESPONSE'
    );
  }

  return parsed.map((item, idx) => ({
    ...item,
    id: `concept-${Date.now()}-${idx}`,
    industry: input.industry,
    budgetRange: input.budgetRange,
    businessModelPreference: input.preferences,
    revenueOpportunities: Array.isArray(item.revenueOpportunities) ? item.revenueOpportunities : [],
    keyFeatures: Array.isArray(item.keyFeatures) ? item.keyFeatures : [],
    potentialChallenges: Array.isArray(item.potentialChallenges) ? item.potentialChallenges : [],
  }));
}

export async function generateBranding(
  concept: StartupConcept,
  customPrompt?: string
): Promise<BrandingData> {
  const ai = getClient();

  const prompt = `Create a complete, cohesive brand identity for the following startup:
Startup Name: ${concept.name}
Description: ${concept.shortDescription}
Problem: ${concept.problemStatement}
Solution: ${concept.proposedSolution}
Target Audience: ${concept.targetAudience}
UVP: ${concept.uniqueValueProposition}
${customPrompt ? `\nFounder Branding Notes: ${customPrompt}` : ''}

Requirements:
1. Provide 4 brand name suggestions (keeping "${concept.name}" or offering sharp alternatives).
2. Provide 4 crisp taglines/slogans.
3. Provide 5 personality traits, clear mission statement, vision statement, and positioning statement.
4. Provide a 5-color palette with valid 6-digit HEX codes (e.g. #0F172A) and clear UI roles (Primary, Accent, Surface, Ink, Muted).
5. Recommend a heading and body Google Font pairing with rationale.
6. Provide 3 logo concepts, each with valid, self-contained geometric SVG markup using viewBox="0 0 120 120" (no external URLs, no <script>, clean geometric vector paths/shapes using the suggested palette colors).`;

  const response = await withRetry(() =>
    ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
      config: {
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        systemInstruction:
          'You are an executive brand director and identity designer. Return clean JSON matching the requested schema. All SVG markup must be clean geometric vector SVG on viewBox="0 0 120 120".',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            nameSuggestions: { type: Type.ARRAY, items: { type: Type.STRING } },
            taglines: { type: Type.ARRAY, items: { type: Type.STRING } },
            personality: { type: Type.ARRAY, items: { type: Type.STRING } },
            mission: { type: Type.STRING },
            vision: { type: Type.STRING },
            positioning: { type: Type.STRING },
            colorPalette: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  hex: { type: Type.STRING },
                  role: { type: Type.STRING },
                },
                required: ['name', 'hex', 'role'],
              },
            },
            typography: {
              type: Type.OBJECT,
              properties: {
                headingFont: { type: Type.STRING },
                bodyFont: { type: Type.STRING },
                rationale: { type: Type.STRING },
              },
              required: ['headingFont', 'bodyFont', 'rationale'],
            },
            logoDirection: { type: Type.STRING },
            logoConcepts: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  style: { type: Type.STRING },
                  rationale: { type: Type.STRING },
                  svgMarkup: { type: Type.STRING },
                },
                required: ['title', 'style', 'rationale', 'svgMarkup'],
              },
            },
          },
          required: [
            'nameSuggestions',
            'taglines',
            'personality',
            'mission',
            'vision',
            'positioning',
            'colorPalette',
            'typography',
            'logoDirection',
            'logoConcepts',
          ],
        },
      },
    })
  );

  const parsed = parseJsonResponse<Omit<BrandingData, 'updatedAt'>>(
    response.text,
    'Failed to generate branding identity.'
  );

  return {
    ...parsed,
    logoConcepts: (parsed.logoConcepts || []).map((logo, idx) => ({
      ...logo,
      id: `logo-${Date.now()}-${idx}`,
      svgMarkup: sanitizeSvg(logo.svgMarkup),
    })),
    updatedAt: new Date().toISOString(),
  };
}

function sanitizeSvg(svg: string): string {
  if (!svg || !svg.includes('<svg')) {
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" fill="none"><rect width="120" height="120" rx="24" fill="#0F172A"/><path d="M36 84L60 32L84 84H70L60 60L50 84H36Z" fill="#3B82F6"/></svg>';
  }
  return svg
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, '')
    .replace(/\son\w+="[^"]*"/gi, '')
    .replace(/\son\w+='[^']*'/gi, '');
}

export async function generateMarketResearch(
  concept: StartupConcept,
  customPrompt?: string
): Promise<MarketResearchData> {
  const ai = getClient();

  const prompt = `Conduct a structured strategic market analysis for this startup concept:
Startup Name: ${concept.name}
Industry: ${concept.industry || 'Technology'}
Description: ${concept.shortDescription}
Problem: ${concept.problemStatement}
Solution: ${concept.proposedSolution}
Target Audience: ${concept.targetAudience}
${customPrompt ? `\nAdditional Focus: ${customPrompt}` : ''}

CRITICAL HONESTY & ACCURACY RULE:
- Clearly state in the disclaimer that these are AI-synthesized strategic estimates and planning assumptions, NOT live-verified market statistics.
- Do NOT fabricate fake exact revenue figures, fake survey percentages, or cite imaginary Gartner/Statista reports.
- In Competitor Analysis, evaluate realistic competitor archetypes or well-known category leaders qualitatively, highlighting structural gaps and differentiation opportunities.
- For customerSegments, provide an AI-estimated relative priorityScore (1-100) representing beachhead attractiveness so the founder can compare segments visually.`;

  const response = await withRetry(() =>
    ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
      config: {
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        systemInstruction:
          'You are a pragmatic market analyst. Never invent fake citations or unverified statistics. Distinguish qualitative industry dynamics and AI planning assumptions clearly.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            disclaimer: { type: Type.STRING },
            industryOverview: { type: Type.STRING },
            targetMarketSummary: { type: Type.STRING },
            customerSegments: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  segment: { type: Type.STRING },
                  description: { type: Type.STRING },
                  priorityScore: { type: Type.INTEGER },
                  willingnessToPay: { type: Type.STRING },
                },
                required: ['segment', 'description', 'priorityScore', 'willingnessToPay'],
              },
            },
            painPoints: { type: Type.ARRAY, items: { type: Type.STRING } },
            competitorAnalysis: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  archetypeOrExample: { type: Type.STRING },
                  offering: { type: Type.STRING },
                  strengths: { type: Type.STRING },
                  gaps: { type: Type.STRING },
                  differentiationNote: { type: Type.STRING },
                },
                required: [
                  'archetypeOrExample',
                  'offering',
                  'strengths',
                  'gaps',
                  'differentiationNote',
                ],
              },
            },
            marketOpportunities: { type: Type.ARRAY, items: { type: Type.STRING } },
            industryTrends: { type: Type.ARRAY, items: { type: Type.STRING } },
            swot: {
              type: Type.OBJECT,
              properties: {
                strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
                weaknesses: { type: Type.ARRAY, items: { type: Type.STRING } },
                opportunities: { type: Type.ARRAY, items: { type: Type.STRING } },
                threats: { type: Type.ARRAY, items: { type: Type.STRING } },
              },
              required: ['strengths', 'weaknesses', 'opportunities', 'threats'],
            },
            potentialRisks: { type: Type.ARRAY, items: { type: Type.STRING } },
            growthOpportunities: { type: Type.ARRAY, items: { type: Type.STRING } },
          },
          required: [
            'disclaimer',
            'industryOverview',
            'targetMarketSummary',
            'customerSegments',
            'painPoints',
            'competitorAnalysis',
            'marketOpportunities',
            'industryTrends',
            'swot',
            'potentialRisks',
            'growthOpportunities',
          ],
        },
      },
    })
  );

  const parsed = parseJsonResponse<Omit<MarketResearchData, 'updatedAt'>>(
    response.text,
    'Failed to generate market research.'
  );

  return {
    ...parsed,
    updatedAt: new Date().toISOString(),
  };
}

export async function generateBusinessCanvas(
  concept: StartupConcept,
  customPrompt?: string
): Promise<BusinessModelCanvasData> {
  const ai = getClient();

  const prompt = `Generate a complete, actionable 9-block Osterwalder Business Model Canvas for this startup:
Name: ${concept.name}
Description: ${concept.shortDescription}
Problem: ${concept.problemStatement}
Solution: ${concept.proposedSolution}
Target Audience: ${concept.targetAudience}
UVP: ${concept.uniqueValueProposition}
Revenue Opportunities: ${concept.revenueOpportunities.join('; ')}
${customPrompt ? `\nAdditional Context: ${customPrompt}` : ''}

Provide 3-5 concise, specific bullet items for each of the 9 blocks.`;

  const response = await withRetry(() =>
    ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
      config: {
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        systemInstruction:
          'You are a startup business model strategist. Produce crisp, specific, non-generic bullet points for each of the 9 Business Model Canvas blocks.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            keyPartners: { type: Type.ARRAY, items: { type: Type.STRING } },
            keyActivities: { type: Type.ARRAY, items: { type: Type.STRING } },
            keyResources: { type: Type.ARRAY, items: { type: Type.STRING } },
            valuePropositions: { type: Type.ARRAY, items: { type: Type.STRING } },
            customerRelationships: { type: Type.ARRAY, items: { type: Type.STRING } },
            channels: { type: Type.ARRAY, items: { type: Type.STRING } },
            customerSegments: { type: Type.ARRAY, items: { type: Type.STRING } },
            costStructure: { type: Type.ARRAY, items: { type: Type.STRING } },
            revenueStreams: { type: Type.ARRAY, items: { type: Type.STRING } },
          },
          required: [
            'keyPartners',
            'keyActivities',
            'keyResources',
            'valuePropositions',
            'customerRelationships',
            'channels',
            'customerSegments',
            'costStructure',
            'revenueStreams',
          ],
        },
      },
    })
  );

  const parsed = parseJsonResponse<Omit<BusinessModelCanvasData, 'updatedAt'>>(
    response.text,
    'Failed to generate Business Model Canvas.'
  );

  return {
    ...parsed,
    updatedAt: new Date().toISOString(),
  };
}

export async function regenerateCanvasBlock(
  concept: StartupConcept,
  blockKey: CanvasBlockKey,
  existingItems: string[],
  instruction?: string
): Promise<string[]> {
  const ai = getClient();

  const blockLabels: Record<CanvasBlockKey, string> = {
    keyPartners: 'Key Partners',
    keyActivities: 'Key Activities',
    keyResources: 'Key Resources',
    valuePropositions: 'Value Propositions',
    customerRelationships: 'Customer Relationships',
    channels: 'Channels',
    customerSegments: 'Customer Segments',
    costStructure: 'Cost Structure',
    revenueStreams: 'Revenue Streams',
  };

  const prompt = `Regenerate and improve the "${blockLabels[blockKey]}" block of the Business Model Canvas for startup "${concept.name}".
Description: ${concept.shortDescription}
Target Audience: ${concept.targetAudience}
UVP: ${concept.uniqueValueProposition}
Current items: ${existingItems.join(' | ') || 'None yet'}
${instruction ? `Founder refinement request: ${instruction}` : 'Provide sharper, more concrete strategic alternatives.'}

Return 3 to 5 concise bullet strings.`;

  const response = await withRetry(() =>
    ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
      config: {
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        systemInstruction:
          'You are a startup business model advisor. Return a JSON object with an array of concise strings under "items".',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            items: { type: Type.ARRAY, items: { type: Type.STRING } },
          },
          required: ['items'],
        },
      },
    })
  );

  const parsed = parseJsonResponse<{ items: string[] }>(
    response.text,
    'Failed to regenerate canvas block.'
  );
  return parsed.items;
}

export async function generateLaunchPlan(
  concept: StartupConcept,
  customPrompt?: string
): Promise<LaunchPlanData> {
  const ai = getClient();

  const prompt = `Build an actionable startup launch roadmap for:
Startup Name: ${concept.name}
Description: ${concept.shortDescription}
Target Audience: ${concept.targetAudience}
Budget Range: ${concept.budgetRange || 'Lean / Bootstrap'}
Key Features: ${concept.keyFeatures.join(', ')}
${customPrompt ? `\nFounder Preferences: ${customPrompt}` : ''}

You MUST return exactly 5 phases in order with these exact phaseName values:
1. "Research and Validation"
2. "Planning and Development"
3. "Pre-launch Preparation"
4. "Product Launch"
5. "Post-launch Growth"

Each phase must have 3-5 concrete, checkable tasks with title, ownerRole, and timeframe.`;

  const response = await withRetry(() =>
    ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
      config: {
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        systemInstruction:
          'You are a startup launch operations lead. Create a practical, milestone-driven launch plan in strict JSON.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            executiveSummary: { type: Type.STRING },
            marketingStrategy: { type: Type.ARRAY, items: { type: Type.STRING } },
            customerAcquisition: { type: Type.ARRAY, items: { type: Type.STRING } },
            budgetConsiderations: { type: Type.ARRAY, items: { type: Type.STRING } },
            launchTimelineSummary: { type: Type.STRING },
            growthStrategy: { type: Type.ARRAY, items: { type: Type.STRING } },
            phases: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  phaseName: { type: Type.STRING },
                  objective: { type: Type.STRING },
                  timeframe: { type: Type.STRING },
                  tasks: {
                    type: Type.ARRAY,
                    items: {
                      type: Type.OBJECT,
                      properties: {
                        title: { type: Type.STRING },
                        ownerRole: { type: Type.STRING },
                        timeframe: { type: Type.STRING },
                      },
                      required: ['title', 'ownerRole', 'timeframe'],
                    },
                  },
                },
                required: ['phaseName', 'objective', 'timeframe', 'tasks'],
              },
            },
          },
          required: [
            'executiveSummary',
            'marketingStrategy',
            'customerAcquisition',
            'budgetConsiderations',
            'launchTimelineSummary',
            'growthStrategy',
            'phases',
          ],
        },
      },
    })
  );

  const parsed = parseJsonResponse<{
    executiveSummary: string;
    marketingStrategy: string[];
    customerAcquisition: string[];
    budgetConsiderations: string[];
    launchTimelineSummary: string;
    growthStrategy: string[];
    phases: Array<{
      phaseName: LaunchPlanData['phases'][number]['phaseName'];
      objective: string;
      timeframe: string;
      tasks: Array<{ title: string; ownerRole: string; timeframe: string }>;
    }>;
  }>(response.text, 'Failed to generate Launch Plan.');

  const canonicalNames: LaunchPlanData['phases'][number]['phaseName'][] = [
    'Research and Validation',
    'Planning and Development',
    'Pre-launch Preparation',
    'Product Launch',
    'Post-launch Growth',
  ];

  return {
    ...parsed,
    phases: parsed.phases.slice(0, 5).map((phase, pIdx) => ({
      id: `phase-${pIdx + 1}`,
      phaseName: canonicalNames[pIdx] ?? phase.phaseName,
      objective: phase.objective,
      timeframe: phase.timeframe,
      tasks: phase.tasks.map((task, tIdx) => ({
        id: `task-${pIdx + 1}-${tIdx + 1}-${Date.now()}`,
        title: task.title,
        ownerRole: task.ownerRole,
        timeframe: task.timeframe,
        completed: false,
      })),
    })),
    updatedAt: new Date().toISOString(),
  };
}
