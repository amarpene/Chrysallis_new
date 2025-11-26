import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { MissionReport } from '../../entities/mission-report.entity';
import { CreateReportDto } from './dto/create-report.dto';
import { UpdateReportDto } from './dto/update-report.dto';

@Injectable()
export class ReportsService {
  constructor(
    @InjectRepository(MissionReport)
    private readonly reportRepository: Repository<MissionReport>,
  ) {}

  async create(createReportDto: CreateReportDto): Promise<MissionReport> {
    try {
      const report = this.reportRepository.create(createReportDto);
      return await this.reportRepository.save(report);
    } catch (error) {
      throw new BadRequestException(
        `Erreur lors de la création du rapport: ${error.message}`,
      );
    }
  }

  async findAll(): Promise<MissionReport[]> {
    return await this.reportRepository.find({
      order: { createdAt: 'DESC' },
    });
  }

  async findOne(id: string): Promise<MissionReport> {
    const report = await this.reportRepository.findOne({
      where: { id },
    });

    if (!report) {
      throw new NotFoundException(`Rapport avec l'ID ${id} non trouvé`);
    }

    return report;
  }

  async update(
    id: string,
    updateReportDto: UpdateReportDto,
  ): Promise<MissionReport> {
    const report = await this.findOne(id);
    Object.assign(report, updateReportDto);
    return await this.reportRepository.save(report);
  }

  async remove(id: string): Promise<void> {
    const report = await this.findOne(id);
    await this.reportRepository.remove(report);
  }
}

