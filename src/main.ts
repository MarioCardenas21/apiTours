import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ConfigService } from '@nestjs/config';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, { cors: true });
  const cfg = app.get(ConfigService);
  const port = Number(cfg.get('PORT') ?? 3000);

  await app.listen(port, '0.0.0.0');
  console.log(`[HTTP] Listening on http://127.0.0.1:${port}`);
}
bootstrap();
