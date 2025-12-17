import {
  Injectable,
  NotFoundException,
  BadRequestException,
  Inject,
  Logger,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Report } from '../../entities/report.entity';
import { CreateReportDto } from './dto/create-report.dto';
import { UpdateReportDto } from './dto/update-report.dto';
import { WINSTON_MODULE_PROVIDER } from 'nest-winston';

@Injectable()
export class ReportsService {
  constructor(
    @InjectRepository(Report)
    private readonly reportRepository: Repository<Report>,
    @Inject(WINSTON_MODULE_PROVIDER) private readonly logger: Logger,
  ) {}

  async create(createReportDto: CreateReportDto): Promise<Report> {
    try {
      const missionInfo = (createReportDto as any).missionId 
        ? ` pour mission ${(createReportDto as any).missionId}` 
        : '';
      this.logger.log(
        `📝 Création d'un rapport${missionInfo}`,
        'ReportsService',
      );
      const report = this.reportRepository.create(createReportDto);
      const saved = await this.reportRepository.save(report);
      this.logger.log(`✅ Rapport créé - ID: ${saved.id}`, 'ReportsService');
      return saved;
    } catch (error) {
      this.logger.error(
        `❌ Erreur création rapport: ${error.message}`,
        error.stack,
        'ReportsService',
      );
      throw new BadRequestException(
        `Erreur lors de la création du rapport: ${error.message}`,
      );
    }
  }

  async findAll(): Promise<Report[]> {
    this.logger.log('🔎 Recherche de tous les rapports', 'ReportsService');
    const reports = await this.reportRepository.find({
      order: { createdAt: 'DESC' },
    });
    this.logger.log(`📦 ${reports.length} rapport(s) trouvé(s)`, 'ReportsService');
    return reports;
  }

  async findByMission(missionId: string): Promise<Report[]> {
    this.logger.log(
      `🔎 Recherche des rapports pour la mission ${missionId}`,
      'ReportsService',
    );
    const reports = await this.reportRepository.find({
      where: { missionId },
      order: { createdAt: 'DESC' },
    });
    this.logger.log(
      `📦 ${reports.length} rapport(s) trouvé(s) pour cette mission`,
      'ReportsService',
    );
    return reports;
  }

  async findOne(id: string): Promise<Report> {
    this.logger.log(`🔎 Recherche du rapport ${id}`, 'ReportsService');
    const report = await this.reportRepository.findOne({
      where: { id },
    });

    if (!report) {
      this.logger.warn(`⚠️ Rapport ${id} non trouvé`, 'ReportsService');
      throw new NotFoundException(`Rapport avec l'ID ${id} non trouvé`);
    }

    this.logger.log(`✅ Rapport trouvé`, 'ReportsService');
    return report;
  }

  async update(
    id: string,
    updateReportDto: UpdateReportDto,
  ): Promise<Report> {
    this.logger.log(`📝 Mise à jour du rapport ${id}`, 'ReportsService');
    const report = await this.findOne(id);
    Object.assign(report, updateReportDto);
    const updated = await this.reportRepository.save(report);
    this.logger.log(`✅ Rapport mis à jour`, 'ReportsService');
    return updated;
  }

  async remove(id: string): Promise<void> {
    this.logger.log(`🗑️ Suppression du rapport ${id}`, 'ReportsService');
    const report = await this.findOne(id);
    await this.reportRepository.remove(report);
    this.logger.log(`✅ Rapport supprimé avec succès`, 'ReportsService');
  }
}

