import { Module, forwardRef } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { MissionsService } from './missions.service';
import { MissionsController } from './missions.controller';
import { Mission } from '../../entities/mission.entity';
import { MissionStep } from '../../entities/mission-step.entity';
import { MissionReport } from '../../entities/mission-report.entity';
import { MissionAlert } from '../../entities/mission-alert.entity';
import { ChatModule } from '../chat/chat.module';
import { OperationsCronService } from './operations.cron';

@Module({
  imports: [
    TypeOrmModule.forFeature([Mission, MissionStep, MissionReport, MissionAlert]),
    forwardRef(() => ChatModule),
  ],
  controllers: [MissionsController],
  providers: [MissionsService, OperationsCronService],
  exports: [MissionsService],
})
export class MissionsModule { }
