import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { TasksService } from './tasks.service';
import { Mission } from '../../entities/mission.entity';

@Module({
    imports: [TypeOrmModule.forFeature([Mission])],
    providers: [TasksService],
})
export class TasksModule { }
