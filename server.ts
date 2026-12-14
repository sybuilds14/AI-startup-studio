import crypto from 'crypto';
import dotenv from 'dotenv';
import express from 'express';
import fs from 'fs';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  GeminiServiceError,
  generateBranding,
  generateBusinessCanvas,
  generateLaunchPlan,
  generateMarketResearch,
  generateStartupIdeas,
  regenerateCanvasBlock,
} from './server/geminiService.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const SHARE_DIR = path.join(__dirname, '.shared_projects');
if (!fs.existsSync(SHARE_DIR)) {
  fs.mkdirSync(SHARE_DIR, { recursive: true });
}

function handleError(res: express.Response, err: unknown) {
  if (err instanceof GeminiServiceError) {
    return res.status(err.status).json({
      error: err.message,
      code: err.code,
    });
  }
  const message = err instanceof Error ? err.message : 'Internal server error';
  return res.status(500).json({
    error: message,
    code: 'INTERNAL_ERROR',
  });
}

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;

  app.use(express.json({ limit: '2mb' }));

  app.get('/api/health', (_req, res) => {
    const apiKey = process.env.GEMINI_API_KEY?.trim();
    const aiConfigured = Boolean(apiKey && apiKey !== 'MY_GEMINI_API_KEY');
    res.json({
      status: 'ok',
      aiConfigured,
      timestamp: new Date().toISOString(),
    });
  });

  app.post('/api/ai/ideas', async (req, res) => {
    try {
      const ideas = await generateStartupIdeas(req.body);
      res.json({ ideas });
    } catch (err) {
      handleError(res, err);
    }
  });

  app.post('/api/ai/branding', async (req, res) => {
    try {
      const { concept, customPrompt } = req.body;
      if (!concept?.name) {
        return res.status(400).json({ error: 'Startup concept is required.', code: 'BAD_REQUEST' });
      }
      const branding = await generateBranding(concept, customPrompt);
      res.json({ branding });
    } catch (err) {
      handleError(res, err);
    }
  });

  app.post('/api/ai/market-research', async (req, res) => {
    try {
      const { concept, customPrompt } = req.body;
      if (!concept?.name) {
        return res.status(400).json({ error: 'Startup concept is required.', code: 'BAD_REQUEST' });
      }
      const marketResearch = await generateMarketResearch(concept, customPrompt);
      res.json({ marketResearch });
    } catch (err) {
      handleError(res, err);
    }
  });

  app.post('/api/ai/business-canvas', async (req, res) => {
    try {
      const { concept, customPrompt } = req.body;
      if (!concept?.name) {
        return res.status(400).json({ error: 'Startup concept is required.', code: 'BAD_REQUEST' });
      }
      const businessCanvas = await generateBusinessCanvas(concept, customPrompt);
      res.json({ businessCanvas });
    } catch (err) {
      handleError(res, err);
    }
  });

  app.post('/api/ai/business-canvas-block', async (req, res) => {
    try {
      const { concept, blockKey, existingItems, instruction } = req.body;
      if (!concept?.name || !blockKey) {
        return res
          .status(400)
          .json({ error: 'Startup concept and blockKey are required.', code: 'BAD_REQUEST' });
      }
      const items = await regenerateCanvasBlock(
        concept,
        blockKey,
        Array.isArray(existingItems) ? existingItems : [],
        instruction
      );
      res.json({ items });
    } catch (err) {
      handleError(res, err);
    }
  });

  app.post('/api/ai/launch-plan', async (req, res) => {
    try {
      const { concept, customPrompt } = req.body;
      if (!concept?.name) {
        return res.status(400).json({ error: 'Startup concept is required.', code: 'BAD_REQUEST' });
      }
      const launchPlan = await generateLaunchPlan(concept, customPrompt);
      res.json({ launchPlan });
    } catch (err) {
      handleError(res, err);
    }
  });

  // Server-backed project snapshot sharing (complementing URL compression + JSON export/import)
  app.post('/api/share', (req, res) => {
    try {
      const { project } = req.body;
      if (!project || !project.id || !project.name) {
        return res.status(400).json({ error: 'Valid project payload is required.' });
      }
      const shareId = crypto.randomBytes(6).toString('hex');
      const filePath = path.join(SHARE_DIR, `${shareId}.json`);
      const payload = {
        shareId,
        sharedAt: new Date().toISOString(),
        project,
      };
      fs.writeFileSync(filePath, JSON.stringify(payload), 'utf-8');
      res.json({ shareId, sharedAt: payload.sharedAt });
    } catch (err) {
      handleError(res, err);
    }
  });

  app.get('/api/share/:id', (req, res) => {
    try {
      const shareId = req.params.id.replace(/[^a-zA-Z0-9_-]/g, '');
      const filePath = path.join(SHARE_DIR, `${shareId}.json`);
      if (!fs.existsSync(filePath)) {
        return res.status(404).json({
          error: 'Shared project snapshot was not found on this server instance.',
          code: 'SHARE_NOT_FOUND',
        });
      }
      const content = fs.readFileSync(filePath, 'utf-8');
      res.json(JSON.parse(content));
    } catch (err) {
      handleError(res, err);
    }
  });

  const httpServer = http.createServer(app);

  if (process.env.NODE_ENV !== 'production') {
    if (process.env.ENABLE_HMR !== 'true') {
      process.env.DISABLE_HMR = 'true';
    }
    const { createServer: createViteServer } = await import('vite');
    const enableHmr = process.env.ENABLE_HMR === 'true' && process.env.DISABLE_HMR !== 'true';
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        allowedHosts: true,
        hmr: enableHmr ? { server: httpServer } : false,
        ws: { server: httpServer },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`AI Startup Studio server listening on http://localhost:${PORT}`);
  });
}

startServer();
