import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule } from '@nestjs/config';
import { databaseConfig } from './config/database.config';
import { MissionsModule } from './modules/missions/missions.module';
import { ReportsModule } from './modules/reports/reports.module';
import { AppController } from './app.controller';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    TypeOrmModule.forRoot(databaseConfig),
    MissionsModule,
    ReportsModule,
  ],
  controllers: [AppController],
})
export class AppModule { }

