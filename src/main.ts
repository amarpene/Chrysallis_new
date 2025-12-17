import { NestFactory } from '@nestjs/core';
import { ValidationPipe, Logger } from '@nestjs/common';
import { WINSTON_MODULE_NEST_PROVIDER } from 'nest-winston';
import { AppModule } from './app.module';
import { LoggingInterceptor } from './common/logging.interceptor';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    bufferLogs: true,
  });

  // Use Winston logger
  const winstonLogger = app.get(WINSTON_MODULE_NEST_PROVIDER);
  app.useLogger(winstonLogger);

  // Global pipes
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      disableErrorMessages: false,
      exceptionFactory: (errors) => {
        const logger = new Logger('ValidationPipe');
        logger.error('❌ Erreurs de validation:');
        errors.forEach(err => {
          logger.error(`  - ${err.property}: ${JSON.stringify(err.constraints)}`);
        });
        return new Error('Validation failed');
      },
    }),
  );

  // Global interceptors
  app.useGlobalInterceptors(new LoggingInterceptor(winstonLogger));

  // Enable CORS with detailed configuration
  app.enableCors({
    origin: ['http://localhost:4200', 'http://127.0.0.1:4200'],
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    credentials: true,
    allowedHeaders: ['Content-Type', 'Authorization', 'Accept'],
  });
  
  winstonLogger.log('✅ CORS activé pour: http://localhost:4200', 'Bootstrap');

  const port = process.env.PORT || 3000;
  await app.listen(port);

  winstonLogger.log('='.repeat(60), 'Bootstrap');
  winstonLogger.log(`🚀 Application is running on: http://localhost:${port}`, 'Bootstrap');
  winstonLogger.log(`📊 Health check: http://localhost:${port}/health`, 'Bootstrap');
  winstonLogger.log(`🔍 API info: http://localhost:${port}/`, 'Bootstrap');
  winstonLogger.log(`📝 Missions API: http://localhost:${port}/missions`, 'Bootstrap');
  winstonLogger.log(`📄 Reports API: http://localhost:${port}/reports`, 'Bootstrap');
  winstonLogger.log(`🌐 Frontend: http://localhost:4200`, 'Bootstrap');
  winstonLogger.log('='.repeat(60), 'Bootstrap');
}

bootstrap();

