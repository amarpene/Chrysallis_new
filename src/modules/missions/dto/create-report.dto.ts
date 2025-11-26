import { IsString, IsOptional } from 'class-validator';

export class CreateReportDto {
  @IsString()
  details: string;

  @IsString()
  agentWriter: string;

  @IsOptional()
  @IsString()
  missionId?: string; // peut être utile si jamais tu veux créer via un autre service
}
