import { NestFactory } from '@nestjs/core';
import { BadRequestException, ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import helmet from 'helmet';
import { AppModule, ObserveInstrument } from './app.module.js';
import { ValidationError } from 'class-validator';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    instrument: ObserveInstrument,
  });
  
  const configService = app.get(ConfigService);

  // Application configuration
  const port = configService.get<number>('PORT', 3000);

  const apiPrefix = configService.get<string>(
    'API_PREFIX',
    'api/v1',
  );

  // Security headers
  app.use(helmet());

  // CORS configuration
  app.enableCors({
    origin: true,
    credentials: true,
  });

  // Global API prefix
  app.setGlobalPrefix(apiPrefix);

  // Global validation
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
  
      exceptionFactory: (validationErrors: ValidationError[]) => {
  
        const errors = validationErrors.map((error) => ({
          field: error.property,
          messages: Object.values(error.constraints ?? {}),
        }));
  
        return new BadRequestException({
          message: 'Validation failed',
          errors,
        });
      },
    }),
  );

  // Swagger configuration
  const swaggerConfig = new DocumentBuilder()
    .setTitle('Ticket Management System API')
    .setDescription('REST API documentation for Ticket Management System')
    .setVersion('1.0')
    .addBearerAuth()
    .build();

  const swaggerDocument = SwaggerModule.createDocument(
    app,
    swaggerConfig,
  );

  SwaggerModule.setup('api/docs', app, swaggerDocument);

  // Graceful shutdown support
  app.enableShutdownHooks();

  await app.listen(port);

  console.log(`Application running on: http://localhost:${port}`);
  console.log(`Swagger documentation: http://localhost:${port}/api/docs`);

}
await bootstrap();
