import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule } from '@nestjs/config';
import { ScheduleModule } from '@nestjs/schedule';
import { databaseConfig } from './config/database.config';
import { MissionsModule } from './modules/missions/missions.module';
import { ReportsModule } from './modules/reports/reports.module';
import { StepsModule } from './modules/steps/steps.module';
import { TasksModule } from './modules/tasks/tasks.module';
import { HealthModule } from './modules/health/health.module';
import { AuthModule } from './modules/auth/auth.module';
import { ChatModule } from './modules/chat/chat.module';
import { LoggerModule } from './common/logger.module';
import { AppController } from './app.controller';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    ScheduleModule.forRoot(),
    TypeOrmModule.forRoot(databaseConfig),
    LoggerModule,
    AuthModule,
    ChatModule,
    MissionsModule,
    ReportsModule,
    StepsModule,
    TasksModule,
    HealthModule,
  ],
  controllers: [AppController],
})
export class AppModule { }

