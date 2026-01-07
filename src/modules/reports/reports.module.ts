import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ReportsService } from './reports.service';
import { ReportsController } from './reports.controller';
import { MissionReport } from '../../entities/mission-report.entity';
import { Mission } from '../../entities/mission.entity';

@Module({
    imports: [TypeOrmModule.forFeature([MissionReport, Mission])],
    controllers: [ReportsController],
    providers: [ReportsService],
    exports: [ReportsService],
})
export class ReportsModule { }
