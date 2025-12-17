import {
    Controller,
    Get,
    Post,
    Body,
    Param,
    HttpCode,
    HttpStatus,
    Inject,
    Logger,
} from '@nestjs/common';
import { ReportsService } from './reports.service';
import { CreateReportDto } from './dto/create-report.dto';
import { WINSTON_MODULE_PROVIDER } from 'nest-winston';

@Controller('missions/:missionId/reports')
export class MissionReportsController {
    constructor(
        private readonly reportsService: ReportsService,
        @Inject(WINSTON_MODULE_PROVIDER) private readonly logger: Logger,
    ) { }

    @Post()
    @HttpCode(HttpStatus.CREATED)
    async create(
        @Param('missionId') missionId: string,
        @Body() createReportDto: CreateReportDto,
    ) {
        this.logger.log(
            `📝 Ajout d'un rapport à la mission ${missionId}`,
            'MissionReportsController',
        );
        // Force le missionId à partir de l'URL
        const reportDto = { ...createReportDto, missionId };
        const report = await this.reportsService.create(reportDto);
        this.logger.log(
            `✅ Rapport créé - ID: ${report.id}`,
            'MissionReportsController',
        );
        return report;
    }

    @Get()
    async findAll(@Param('missionId') missionId: string) {
        this.logger.log(
            `📋 Récupération des rapports pour la mission ${missionId}`,
            'MissionReportsController',
        );
        const reports = await this.reportsService.findByMission(missionId);
        this.logger.log(
            `✅ ${reports.length} rapport(s) récupéré(s)`,
            'MissionReportsController',
        );
        return reports;
    }
}
