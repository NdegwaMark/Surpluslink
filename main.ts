import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  // In production set CORS_ORIGIN to the deployed client URL.
  app.enableCors({ origin: process.env.CORS_ORIGIN ?? '*' });
  await app.listen(Number(process.env.PORT) || 3000);
}

bootstrap();
