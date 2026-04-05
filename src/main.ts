/**
 * SnapTranslate API entry: loads env via ConfigModule, enables CORS for the Vite
 * dev server (or values in CORS_ORIGIN), listens on PORT or 3000.
 */
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

function parseCorsOrigins(raw: string | undefined): string | string[] {
  if (!raw?.trim()) {
    return ['http://localhost:5173'];
  }
  const parts = raw
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  if (parts.length === 1 && parts[0] === '*') {
    return '*';
  }
  return parts;
}

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const configService = app.get(ConfigService);
  const origin = parseCorsOrigins(configService.get<string>('CORS_ORIGIN'));
  app.enableCors({
    origin,
    methods: ['GET', 'HEAD', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Accept'],
  });
  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
