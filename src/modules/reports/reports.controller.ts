import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  HttpCode,
  HttpStatus,
  Inject,
  Logger,
} from '@nestjs/common';
import { ReportsService } from './reports.service';
import { CreateReportDto } from './dto/create-report.dto';
import { UpdateReportDto } from './dto/update-report.dto';
import { WINSTON_MODULE_PROVIDER } from 'nest-winston';

@Controller('reports')
export class ReportsController {
  constructor(
    private readonly reportsService: ReportsService,
    @Inject(WINSTON_MODULE_PROVIDER) private readonly logger: Logger,
  ) { }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() createReportDto: CreateReportDto) {
    this.logger.log(
      `📝 Création d'un rapport par ${createReportDto.agentWriter}`,
      'ReportsController',
    );
    const report = await this.reportsService.create(createReportDto);
    this.logger.log(`✅ Rapport créé - ID: ${report.id}`, 'ReportsController');
    return report;
  }

  @Get()
  async findAll() {
    this.logger.log('📋 Récupération de tous les rapports', 'ReportsController');
    const reports = await this.reportsService.findAll();
    this.logger.log(
      `✅ ${reports.length} rapport(s) récupéré(s)`,
      'ReportsController',
    );
    return reports;
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    this.logger.log(`🔍 Recherche du rapport ${id}`, 'ReportsController');
    const report = await this.reportsService.findOne(id);
    this.logger.log(
      `✅ Rapport trouvé par ${report.agentWriter}`,
      'ReportsController',
    );
    return report;
  }

  @Patch(':id')
  async update(@Param('id') id: string, @Body() updateReportDto: UpdateReportDto) {
    this.logger.log(`📝 Mise à jour du rapport ${id}`, 'ReportsController');
    const report = await this.reportsService.update(id, updateReportDto);
    this.logger.log(
      `✅ Rapport mis à jour par ${report.agentWriter}`,
      'ReportsController',
    );
    return report;
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param('id') id: string) {
    this.logger.log(`🗑️ Suppression du rapport ${id}`, 'ReportsController');
    await this.reportsService.remove(id);
    this.logger.log(`✅ Rapport supprimé avec succès`, 'ReportsController');
  }
}

