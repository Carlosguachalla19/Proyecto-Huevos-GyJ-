import 'dotenv/config';
import 'reflect-metadata';
import express from 'express';
import type { Request, Response, NextFunction } from 'express';
import path from 'path';
import { createNestBackend } from './backend/dist/bootstrap.js';

async function startServer() {
  const expressApp = express();
  expressApp.set('trust proxy', 1);

  const isProd = process.env.NODE_ENV === 'production';

  // Registrar frontend (Vite en dev / estáticos en prod) ANTES del router 404 de NestJS,
  // omitiendo cualquier ruta que empiece por /api
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });

    expressApp.use((req: Request, res: Response, next: NextFunction) => {
      if (req.path.startsWith('/api')) {
        return next();
      }
      return vite.middlewares(req, res, next);
    });
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    const staticMiddleware = express.static(distDir);

    expressApp.use((req: Request, res: Response, next: NextFunction) => {
      if (req.path.startsWith('/api')) {
        return next();
      }
      return staticMiddleware(req, res, (err?: unknown) => {
        if (err) return next(err);
        if (req.method === 'GET' || req.method === 'HEAD') {
          return res.sendFile(path.join(distDir, 'index.html'));
        }
        return next();
      });
    });
  }

  const { app } = await createNestBackend(expressApp);

  const port = Number(process.env.PORT || 3000);
  await app.listen(port, '0.0.0.0');
  console.log(`Huevos GyJ Full-Stack (NestJS + React) corriendo en http://0.0.0.0:${port}`);
  console.log(`Documentación Swagger API en http://0.0.0.0:${port}/api/docs`);
}

startServer().catch((err) => {
  console.error('Error al iniciar el servidor:', err);
  process.exit(1);
});
