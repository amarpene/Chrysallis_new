import { IsString, IsUUID } from 'class-validator';

export class CreateReportDto {
    @IsUUID()
    missionId: string;

    @IsString()
    details: string;

    @IsString()
    agentAuthor: string;
}
