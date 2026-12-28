import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import cookieParser from 'cookie-parser';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.use(cookieParser());
  app.enableCors({ origin: process.env.CLIENT_ORIGIN, credentials: true });
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
    }),
  );

  const config = new DocumentBuilder()
    .setTitle('SecureNotes API')
    .setDescription(
      'Notas personales con sesiones seguras. Regístrate en /auth/register, copia el accessToken y pégalo en Authorize.',
    )
    .setVersion('1.0')
    .addBearerAuth()
    .build();
  SwaggerModule.setup('api', app, SwaggerModule.createDocument(app, config));

  // La raíz lleva a la documentación interactiva
  app
    .getHttpAdapter()
    .get('/', (_req: unknown, res: { redirect: (url: string) => void }) =>
      res.redirect('/api'),
    );

  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();