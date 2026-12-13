import express from 'express';
import { createApp } from './server/app.js';
import { openStore } from './server/store.js';
import { importQuestions } from './server/catalogue.js';
import seed from './data/questions.json' with { type: 'json' };

async function initialize() {
  if (!process.env.MONGODB_URI?.trim() || process.env.NODE_ENV !== 'production') {
    throw new Error('Missing production configuration');
  }
  const store = await openStore();
  try {
    await importQuestions(store, seed, true);
    const api = createApp(store);
    if (process.env.VERCEL === '1') api.set('trust proxy', 1);
    return api;
  } catch (error) {
    await store.close();
    throw error;
  }
}

// Share initialization across concurrent requests on the same warm instance.
let ready;
const app = express();
app.disable('x-powered-by');
app.use(async (req, res, next) => {
  ready ??= initialize().catch((error) => {
    ready = undefined;
    console.error('CodeTrack initialization failed', error.name);
    return null;
  });
  const api = await ready;
  if (!api) {
    return res.set('Cache-Control', 'no-store').status(503).json({ error: 'Service unavailable.' });
  }
  return api(req, res, next);
});

export default app;
