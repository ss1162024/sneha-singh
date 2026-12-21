import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import express from 'express';
import { accountRouter } from './src/routes/accountRoutes.ts';
import { adminRouter } from './src/routes/adminRoutes.ts';
import { authRouter } from './src/routes/authRoutes.ts';
import { storeRouter } from './src/routes/storeRoutes.ts';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = Number(process.env['PORT']) || 3000;

  app.set('trust proxy', 1);
  app.use(express.json({ limit: '2mb' }));

  // API routes
  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', service: 'YOUNIQUE VASTRA' });
  });

  app.use('/api/auth', authRouter);
  app.use('/api/store', storeRouter);
  app.use('/api/account', accountRouter);
  app.use('/api/admin', adminRouter);

  // Unknown API routes return JSON 404
  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  const isProd = process.env['NODE_ENV'] === 'production';

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    const indexHtml = path.join(distDir, 'index.html');
    if (!fs.existsSync(indexHtml)) {
      console.error(`Production build missing at ${indexHtml}. Run "npm run build" before starting.`);
    }
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(503).send('Application build not found. Please rebuild and redeploy.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`YOUNIQUE VASTRA server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
