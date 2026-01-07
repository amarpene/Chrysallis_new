import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Mission } from '../../entities/mission.entity';
import { MissionReport } from '../../entities/mission-report.entity';
import { CreateReportDto } from './dto/create-report.dto';
import { UpdateReportDto } from './dto/update-report.dto';

@Injectable()
export class ReportsService {
    constructor(
        @InjectRepository(MissionReport) private readonly reportRepo: Repository<MissionReport>,
        @InjectRepository(Mission) private readonly missionRepo: Repository<Mission>,
    ) { }

    async create(dto: CreateReportDto): Promise<MissionReport> {
        const mission = await this.missionRepo.findOne({ where: { id: dto.missionId } });
        if (!mission) throw new NotFoundException('Mission not found');

        const report = this.reportRepo.create({
            mission,
            details: dto.details,
            agentAuthor: dto.agentAuthor,
        });
        return this.reportRepo.save(report);
    }

    findAll(): Promise<MissionReport[]> {
        return this.reportRepo.find({ relations: ['mission'] });
    }

    async findOne(id: string): Promise<MissionReport> {
        const r = await this.reportRepo.findOne({ where: { id }, relations: ['mission'] });
        if (!r) throw new NotFoundException('Report not found');
        return r;
    }

    async update(id: string, dto: UpdateReportDto): Promise<MissionReport> {
        const report = await this.findOne(id);
        if (dto.missionId) {
            const mission = await this.missionRepo.findOne({ where: { id: dto.missionId } });
            if (!mission) throw new NotFoundException('Mission not found');
            report.mission = mission;
        }
        if (dto.details !== undefined) report.details = dto.details;
        if (dto.agentAuthor !== undefined) report.agentAuthor = dto.agentAuthor;
        return this.reportRepo.save(report);
    }

    async remove(id: string): Promise<void> {
        const report = await this.findOne(id);
        await this.reportRepo.remove(report);
    }
}
