import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ReportsService } from './reports.service';
import { ReportsController } from './reports.controller';
import { MissionReportsController } from './mission-reports.controller';
import { Report } from '../../entities/report.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Report])],
  controllers: [ReportsController, MissionReportsController],
  providers: [ReportsService],
  exports: [ReportsService],
})
export class ReportsModule { }

