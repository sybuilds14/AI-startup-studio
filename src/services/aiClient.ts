import type {
  BrandingData,
  BusinessModelCanvasData,
  CanvasBlockKey,
  IdeaGeneratorInput,
  LaunchPlanData,
  MarketResearchData,
  StartupConcept,
} from '../types/startup';

export class AIClientError extends Error {
  code: string;
  status: number;

  constructor(message: string, code = 'AI_ERROR', status = 500) {
    super(message);
    this.name = 'AIClientError';
    this.code = code;
    this.status = status;
  }

  get isMissingKey(): boolean {
    return this.code === 'API_KEY_MISSING' || this.code === 'API_KEY_INVALID';
  }

  get isOffline(): boolean {
    return this.code === 'OFFLINE';
  }
}

async function postAI<T>(endpoint: string, payload: unknown): Promise<T> {
  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    throw new AIClientError(
      'You are currently offline. Live Gemini AI generation requires an active internet connection, while saved projects remain editable locally.',
      'OFFLINE',
      0
    );
  }

  let response: Response;
  try {
    response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
  } catch {
    throw new AIClientError(
      'Unable to reach the AI backend server. Check your network connection and ensure the server is running.',
      'NETWORK_ERROR',
      0
    );
  }

  let parsedData: ({ error?: string; code?: string } & Partial<T>) | null = null;
  if (typeof response.text === 'function') {
    const rawText = await response.text().catch(() => '');
    if (rawText) {
      try {
        parsedData = JSON.parse(rawText) as { error?: string; code?: string } & Partial<T>;
      } catch {
        parsedData = null;
      }
    }
  } else if (typeof response.json === 'function') {
    parsedData = (await response.json().catch(() => null)) as
      | ({ error?: string; code?: string } & Partial<T>)
      | null;
  }

  if (!response.ok) {
    throw new AIClientError(
      parsedData?.error || `AI request failed (${response.status})`,
      parsedData?.code || 'AI_ERROR',
      response.status
    );
  }

  if (!parsedData || typeof parsedData !== 'object') {
    throw new AIClientError(
      'Received an unexpected non-JSON response from the AI server. Please retry.',
      'INVALID_RESPONSE',
      response.status
    );
  }

  return parsedData as T;
}

export async function checkAIHealth(): Promise<{ status: string; aiConfigured: boolean }> {
  try {
    const res = await fetch('/api/health');
    if (!res.ok) return { status: 'error', aiConfigured: false };
    return (await res.json()) as { status: string; aiConfigured: boolean };
  } catch {
    return { status: 'offline', aiConfigured: false };
  }
}

export async function requestStartupIdeas(input: IdeaGeneratorInput): Promise<StartupConcept[]> {
  const data = await postAI<{ ideas: StartupConcept[] }>('/api/ai/ideas', input);
  if (!Array.isArray(data.ideas)) {
    throw new AIClientError(
      'AI response did not include a valid list of startup ideas. Please retry.',
      'INVALID_RESPONSE',
      502
    );
  }
  return data.ideas;
}

export async function requestBranding(
  concept: StartupConcept,
  customPrompt?: string
): Promise<BrandingData> {
  const data = await postAI<{ branding: BrandingData }>('/api/ai/branding', {
    concept,
    customPrompt,
  });
  if (!data.branding || typeof data.branding !== 'object') {
    throw new AIClientError(
      'AI response did not include branding data. Please retry.',
      'INVALID_RESPONSE',
      502
    );
  }
  return data.branding;
}

export async function requestMarketResearch(
  concept: StartupConcept,
  customPrompt?: string
): Promise<MarketResearchData> {
  const data = await postAI<{ marketResearch: MarketResearchData }>('/api/ai/market-research', {
    concept,
    customPrompt,
  });
  if (!data.marketResearch || typeof data.marketResearch !== 'object') {
    throw new AIClientError(
      'AI response did not include market research data. Please retry.',
      'INVALID_RESPONSE',
      502
    );
  }
  return data.marketResearch;
}

export async function requestBusinessCanvas(
  concept: StartupConcept,
  customPrompt?: string
): Promise<BusinessModelCanvasData> {
  const data = await postAI<{ businessCanvas: BusinessModelCanvasData }>('/api/ai/business-canvas', {
    concept,
    customPrompt,
  });
  if (!data.businessCanvas || typeof data.businessCanvas !== 'object') {
    throw new AIClientError(
      'AI response did not include Business Model Canvas data. Please retry.',
      'INVALID_RESPONSE',
      502
    );
  }
  return data.businessCanvas;
}

export async function requestCanvasBlockRegeneration(
  concept: StartupConcept,
  blockKey: CanvasBlockKey,
  existingItems: string[],
  instruction?: string
): Promise<string[]> {
  const data = await postAI<{ items: string[] }>('/api/ai/business-canvas-block', {
    concept,
    blockKey,
    existingItems,
    instruction,
  });
  if (!Array.isArray(data.items)) {
    throw new AIClientError(
      'AI response did not include updated canvas items. Please retry.',
      'INVALID_RESPONSE',
      502
    );
  }
  return data.items;
}

export async function requestLaunchPlan(
  concept: StartupConcept,
  customPrompt?: string
): Promise<LaunchPlanData> {
  const data = await postAI<{ launchPlan: LaunchPlanData }>('/api/ai/launch-plan', {
    concept,
    customPrompt,
  });
  if (!data.launchPlan || typeof data.launchPlan !== 'object') {
    throw new AIClientError(
      'AI response did not include launch plan data. Please retry.',
      'INVALID_RESPONSE',
      502
    );
  }
  return data.launchPlan;
}
