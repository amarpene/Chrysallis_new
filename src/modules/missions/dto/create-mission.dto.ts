import { IsString, IsEnum, IsDateString, IsOptional } from 'class-validator';
import { MissionStatus } from '../../../entities/mission.entity';

export class CreateMissionDto {
  @IsString()
  title: string;

  @IsEnum(MissionStatus)
  @IsOptional()
  status?: MissionStatus;

  @IsString()
  agentReferent: string;

  @IsDateString()
  @IsOptional()
  startDate?: string;

  @IsDateString()
  @IsOptional()
  endDate?: string;
}

