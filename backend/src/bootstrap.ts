import 'reflect-metadata';
import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { ExpressAdapter } from '@nestjs/platform-express';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import express, { Express } from 'express';
import { AppModule } from './app.module.js';

export async function createNestBackend(existingExpressApp?: Express) {
  const expressApp = existingExpressApp || express();
  const adapter = new ExpressAdapter(expressApp);

  const app = await NestFactory.create(AppModule, adapter, {
    logger: ['error', 'warn', 'log'],
  });

  app.setGlobalPrefix('api');

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: { enableImplicitConversion: true },
    }),
  );

  // CORS configurado sin wildcard en endpoints autenticados
  const allowedOrigin = process.env.APP_URL?.trim();
  app.enableCors({
    origin: allowedOrigin ? [allowedOrigin, 'http://localhost:3000'] : true,
    credentials: true,
  });

  const swaggerConfig = new DocumentBuilder()
    .setTitle('Huevos GyJ - API Backend NestJS')
    .setDescription(
      'Documentación oficial OpenAPI / Swagger para la tienda mayorista y minorista Huevos GyJ. Incluye autenticación JWT, permisos por rol, CAPTCHA, bloqueo tras 3 intentos, recuperación de contraseña, bitácora de accesos, estadísticas y reportes PDF.',
    )
    .setVersion('1.0.0')
    .addBearerAuth()
    .build();

  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('api/docs', app, document, {
    swaggerOptions: {
      persistAuthorization: true,
    },
  });

  await app.init();

  return { app, expressApp };
}
