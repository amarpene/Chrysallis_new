import {
  Injectable,
  NotFoundException,
  BadRequestException,
  Inject,
  Logger,
  forwardRef,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Mission } from '../../entities/mission.entity';
import { MissionStatus } from '../../entities/mission-status.enum';
import { CreateMissionDto } from './dto/create-mission.dto';
import { UpdateMissionDto } from './dto/update-mission.dto';
import { WINSTON_MODULE_PROVIDER } from 'nest-winston';
import { ChatGateway } from '../chat/chat.gateway';

@Injectable()
export class MissionsService {
  // DB-backed; in-memory stores removed

  constructor(
    @InjectRepository(Mission)
    private readonly missionRepository: Repository<Mission>,
    @InjectRepository(require('../../entities/mission-step.entity').MissionStep)
    private readonly stepRepository: Repository<any>,
    @InjectRepository(require('../../entities/mission-report.entity').MissionReport)
    private readonly reportRepository: Repository<any>,
    @Inject(WINSTON_MODULE_PROVIDER) private readonly logger: Logger,
    @Inject(forwardRef(() => ChatGateway)) private readonly chatGateway: ChatGateway,
  ) { }

  async create(createMissionDto: CreateMissionDto): Promise<Mission> {
    try {
      const mission = this.missionRepository.create({
        ...createMissionDto,
        startDate: createMissionDto.startDate
          ? new Date(createMissionDto.startDate)
          : null,
        endDate: createMissionDto.endDate
          ? new Date(createMissionDto.endDate)
          : null,
      });

      const savedMission = await this.missionRepository.save(mission);

      // Notifications WebSocket
      const payload = {
        id: savedMission.id,
        title: savedMission.title,
        status: savedMission.status,
        agentReferent: savedMission.agentReferent,
      };
      // Broadcast info
      this.chatGateway.sendMissionNotification('mission-created', payload);
      // Ciblé pour l'agent assigné
      if (savedMission.agentReferent) {
        this.chatGateway.sendToUser(savedMission.agentReferent, 'mission-assigned', payload);
      }

      return savedMission;
    } catch (error) {
      throw new BadRequestException(
        `Erreur lors de la création de la mission: ${error.message}`,
      );
    }
  }

  async findAll(assignedTo?: string): Promise<Mission[]> {
    this.logger.log('🔎 Requête DB: SELECT missions', 'MissionsService');
    const where: any = assignedTo ? { agentReferent: assignedTo } : {};
    const missions = await this.missionRepository.find({
      where,
      order: { createdAt: 'DESC' },
    });
    this.logger.log(`💾 DB: ${missions.length} mission(s) trouvée(s)`, 'MissionsService');
    return missions;
  }

  async findOne(id: string): Promise<Mission> {
    const mission = await this.missionRepository.findOne({
      where: { id },
    });

    if (!mission) {
      throw new NotFoundException(`Mission avec l'ID ${id} non trouvée`);
    }

    return mission;
  }

  async update(id: string, updateMissionDto: UpdateMissionDto): Promise<Mission> {
    const mission = await this.findOne(id);
    const oldStatus = mission.status;

    if (updateMissionDto.title !== undefined) {
      mission.title = updateMissionDto.title;
    }

    if (updateMissionDto.status !== undefined) {
      mission.status = updateMissionDto.status;
    }

    let agentChanged = false;
    let newAgent: string | undefined;
    if (updateMissionDto.agentReferent !== undefined) {
      agentChanged = mission.agentReferent !== updateMissionDto.agentReferent;
      mission.agentReferent = updateMissionDto.agentReferent;
      newAgent = updateMissionDto.agentReferent;
    }

    if (updateMissionDto.startDate !== undefined) {
      mission.startDate = updateMissionDto.startDate
        ? new Date(updateMissionDto.startDate)
        : null;
    }

    if (updateMissionDto.endDate !== undefined) {
      mission.endDate = updateMissionDto.endDate
        ? new Date(updateMissionDto.endDate)
        : null;
    }

    const updatedMission = await this.missionRepository.save(mission);

    // Déterminer le type de notification
    let notificationEvent = 'mission-updated';
    if (updatedMission.status === MissionStatus.COMPLETED && oldStatus !== MissionStatus.COMPLETED) {
      notificationEvent = 'mission-completed';
    } else if ((updatedMission.status === MissionStatus.CANCELLED || updatedMission.status === MissionStatus.ABORTED) &&
      (oldStatus !== MissionStatus.CANCELLED && oldStatus !== MissionStatus.ABORTED)) {
      notificationEvent = 'mission-cancelled';
    }

    // Notification WebSocket
    const payload = {
      id: updatedMission.id,
      title: updatedMission.title,
      status: updatedMission.status,
      agentReferent: updatedMission.agentReferent,
      oldStatus,
    };
    this.chatGateway.sendMissionNotification(notificationEvent, payload);
    if (agentChanged && newAgent) {
      this.chatGateway.sendToUser(newAgent, 'mission-assigned', payload);
    }

    return updatedMission;
  }

  async remove(id: string): Promise<void> {
    const mission = await this.findOne(id);

    // Notification WebSocket avant suppression
    this.chatGateway.sendMissionNotification('mission-deleted', {
      id: mission.id,
      title: mission.title,
      status: mission.status,
    });

    await this.missionRepository.remove(mission);
  }

  // Methods for steps with in-memory storage
  async getStepsForMission(missionId: string): Promise<any[]> {
    await this.findOne(missionId);
    return this.stepRepository.find({ where: { mission: { id: missionId } }, order: { createdAt: 'ASC' } });
  }

  async addStep(missionId: string, stepData: any): Promise<any> {
    const mission = await this.findOne(missionId);
    const step = this.stepRepository.create({ ...stepData, mission });
    const saved = await this.stepRepository.save(step);
    this.logger.log(`✅ Step créé pour mission ${missionId}`, 'MissionsService');
    return saved;
  }

  async updateStep(missionId: string, stepId: string, stepData: any): Promise<any> {
    const step = await this.stepRepository.findOne({ where: { id: stepId, mission: { id: missionId } }, relations: ['mission'] });
    if (!step) throw new NotFoundException(`Step ${stepId} non trouvé`);
    Object.assign(step, stepData);
    return this.stepRepository.save(step);
  }

  async deleteStep(missionId: string, stepId: string): Promise<void> {
    const step = await this.stepRepository.findOne({ where: { id: stepId, mission: { id: missionId } } });
    if (!step) throw new NotFoundException(`Step ${stepId} non trouvé`);
    await this.stepRepository.remove(step);
    this.logger.log(`✅ Step ${stepId} supprimé`, 'MissionsService');
  }

  // Methods for reports with in-memory storage
  async getReportsForMission(missionId: string): Promise<any[]> {
    await this.findOne(missionId);
    return this.reportRepository.find({ where: { mission: { id: missionId } }, relations: ['missionStep'], order: { createdAt: 'ASC' } });
  }

  async addReport(missionId: string, reportData: any): Promise<any> {
    const mission = await this.findOne(missionId);
    const step = reportData.missionStepId ? await this.stepRepository.findOne({ where: { id: reportData.missionStepId, mission: { id: missionId } } }) : null;
    const report = this.reportRepository.create({ details: reportData.details, agentAuthor: reportData.agentAuthor, mission, missionStep: step });
    const saved = await this.reportRepository.save(report);
    this.logger.log(`✅ Report créé pour mission ${missionId}`, 'MissionsService');
    // Broadcast notification for new report
    this.chatGateway.sendMissionNotification('report-created', {
      id: saved.id,
      missionId: mission.id,
      title: mission.title,
      agentAuthor: saved.agentAuthor,
    });
    return saved;
  }

  async updateReport(missionId: string, reportId: string, reportData: any): Promise<any> {
    const report = await this.reportRepository.findOne({ where: { id: reportId, mission: { id: missionId } }, relations: ['mission', 'missionStep'] });
    if (!report) throw new NotFoundException(`Report ${reportId} non trouvé`);
    if (reportData.missionStepId) {
      const step = await this.stepRepository.findOne({ where: { id: reportData.missionStepId, mission: { id: missionId } } });
      report.missionStep = step;
    }
    if (reportData.details !== undefined) report.details = reportData.details;
    if (reportData.agentAuthor !== undefined) report.agentAuthor = reportData.agentAuthor;
    return this.reportRepository.save(report);
  }

  async deleteReport(missionId: string, reportId: string): Promise<void> {
    const report = await this.reportRepository.findOne({ where: { id: reportId, mission: { id: missionId } } });
    if (!report) throw new NotFoundException(`Report ${reportId} non trouvé`);
    await this.reportRepository.remove(report);
    this.logger.log(`✅ Report ${reportId} supprimé`, 'MissionsService');
  }
}
