import 'dotenv/config';
import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true, // Strips properties without validation decorators
      transform: true, // Automatically transforms payloads to DTO instances
    }),
  );
  await app.listen(process.env.PORT ?? 3000);
}

await bootstrap();
