import {
  GeminiServiceError,
  generateBranding,
  generateBusinessCanvas,
  generateLaunchPlan,
  generateMarketResearch,
  generateStartupIdeas,
  regenerateCanvasBlock,
} from '../server/geminiService.ts';

interface VercelRequest {
  method?: string;
  query: Record<string, string | string[] | undefined>;
  body: Record<string, unknown>;
}

interface VercelResponse {
  status: (code: number) => VercelResponse;
  json: (data: unknown) => void;
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const action = Array.isArray(req.query.action) ? req.query.action[0] : req.query.action;

  if (req.method === 'GET' && action === 'health') {
    const apiKey = process.env.GEMINI_API_KEY?.trim();
    return res.status(200).json({
      status: 'ok',
      aiConfigured: Boolean(apiKey && apiKey !== 'MY_GEMINI_API_KEY'),
      runtime: 'vercel-serverless',
    });
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const body = req.body as Record<string, any>;
    switch (action) {
      case 'ideas':
        return res.status(200).json({ ideas: await generateStartupIdeas(body as any) });
      case 'branding':
        return res.status(200).json({ branding: await generateBranding(body.concept, body.customPrompt) });
      case 'market-research':
        return res
          .status(200)
          .json({ marketResearch: await generateMarketResearch(body.concept, body.customPrompt) });
      case 'business-canvas':
        return res
          .status(200)
          .json({ businessCanvas: await generateBusinessCanvas(body.concept, body.customPrompt) });
      case 'business-canvas-block':
        return res.status(200).json({
          items: await regenerateCanvasBlock(
            body.concept,
            body.blockKey,
            body.existingItems || [],
            body.instruction
          ),
        });
      case 'launch-plan':
        return res
          .status(200)
          .json({ launchPlan: await generateLaunchPlan(body.concept, body.customPrompt) });
      default:
        return res.status(400).json({ error: 'Unknown AI action' });
    }
  } catch (err) {
    if (err instanceof GeminiServiceError) {
      return res.status(err.status).json({ error: err.message, code: err.code });
    }
    return res.status(500).json({ error: err instanceof Error ? err.message : 'Server error' });
  }
}
