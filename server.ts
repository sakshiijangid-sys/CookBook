import 'dotenv/config';
import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import {
  handleNutritionAnalysis,
  handlePriceBatch,
  handleSinglePrice,
} from './server/geminiService.js';

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '256kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  // --- Server-Side Gemini Batch Grocery Pricing ---
  app.post('/api/gemini/price/batch', async (req, res) => {
    const result = await handlePriceBatch(req.body ?? {});
    return res.status(result.status).json(result.body);
  });

  // --- Server-Side Gemini Single-Item Grocery Pricing ---
  app.post('/api/gemini/price', async (req, res) => {
    const result = await handleSinglePrice(req.body ?? {});
    return res.status(result.status).json(result.body);
  });

  // --- Server-Side Gemini NutriCare Nutrition & Health Classifier ---
  app.post('/api/gemini/nutrition', async (req, res) => {
    const result = await handleNutritionAnalysis(req.body ?? {});
    return res.status(result.status).json(result.body);
  });

  // --- Vite Dev Middleware and Production Static Files ---
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[CookBook Server] Running at http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Critical server failure on startup:', err);
});
