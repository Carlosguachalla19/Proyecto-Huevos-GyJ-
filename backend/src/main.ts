import 'reflect-metadata';
import { createNestBackend } from './bootstrap.js';

async function startStandalone() {
  const port = Number(process.env.PORT || 3001);
  const { app } = await createNestBackend();
  await app.listen(port, '0.0.0.0');
  console.log(`NestJS Backend escuchando en http://0.0.0.0:${port}/api`);
  console.log(`Swagger Docs disponible en http://0.0.0.0:${port}/api/docs`);
}

startStandalone().catch((err) => {
  console.error('Error iniciando NestJS:', err);
  process.exit(1);
});
