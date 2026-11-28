import 'reflect-metadata';
import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { resolve } from 'node:path';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  const staticDirectory = process.env['STATIC_DIRECTORY'];
  const trustProxyHops = Number(process.env['TRUST_PROXY_HOPS'] || 0);
  if (trustProxyHops > 0) app.set('trust proxy', trustProxyHops);
  if (staticDirectory) app.useStaticAssets(resolve(staticDirectory));
  app.setGlobalPrefix('api');
  app.enableShutdownHooks();
  await app.listen(Number(process.env['PORT'] || 3000), process.env['HOST'] || '127.0.0.1');
}

bootstrap().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
