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
import { Mission, MissionStatus } from '../../entities/mission.entity';
import { CreateMissionDto } from './dto/create-mission.dto';
import { UpdateMissionDto } from './dto/update-mission.dto';
import { WINSTON_MODULE_PROVIDER } from 'nest-winston';
import { ChatGateway } from '../chat/chat.gateway';

@Injectable()
export class MissionsService {
  // Stockage temporaire en mémoire pour steps et reports
  private stepsStore: Map<string, any[]> = new Map();
  private reportsStore: Map<string, any[]> = new Map();

  constructor(
    @InjectRepository(Mission)
    private readonly missionRepository: Repository<Mission>,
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

      // Notification WebSocket
      this.chatGateway.sendMissionNotification('mission-created', {
        id: savedMission.id,
        title: savedMission.title,
        status: savedMission.status,
        agentReferent: savedMission.agentReferent,
      });

      return savedMission;
    } catch (error) {
      throw new BadRequestException(
        `Erreur lors de la création de la mission: ${error.message}`,
      );
    }
  }

  async findAll(): Promise<Mission[]> {
    this.logger.log('🔎 Requête DB: SELECT missions', 'MissionsService');
    const missions = await this.missionRepository.find({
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

    if (updateMissionDto.agentReferent !== undefined) {
      mission.agentReferent = updateMissionDto.agentReferent;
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
    this.chatGateway.sendMissionNotification(notificationEvent, {
      id: updatedMission.id,
      title: updatedMission.title,
      status: updatedMission.status,
      agentReferent: updatedMission.agentReferent,
      oldStatus,
    });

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
    return this.stepsStore.get(missionId) || [];
  }

  async addStep(missionId: string, stepData: any): Promise<any> {
    await this.findOne(missionId);
    
    const steps = this.stepsStore.get(missionId) || [];
    const newStep = {
      id: `step-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      ...stepData,
      missionId,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    
    steps.push(newStep);
    this.stepsStore.set(missionId, steps);
    
    this.logger.log(`✅ Step créé pour mission ${missionId}`, 'MissionsService');
    return newStep;
  }

  async updateStep(missionId: string, stepId: string, stepData: any): Promise<any> {
    await this.findOne(missionId);
    
    const steps = this.stepsStore.get(missionId) || [];
    const stepIndex = steps.findIndex(s => s.id === stepId);
    
    if (stepIndex === -1) {
      throw new NotFoundException(`Step ${stepId} non trouvé`);
    }
    
    steps[stepIndex] = {
      ...steps[stepIndex],
      ...stepData,
      updatedAt: new Date(),
    };
    
    this.stepsStore.set(missionId, steps);
    return steps[stepIndex];
  }

  async deleteStep(missionId: string, stepId: string): Promise<void> {
    await this.findOne(missionId);
    
    const steps = this.stepsStore.get(missionId) || [];
    const filteredSteps = steps.filter(s => s.id !== stepId);
    
    this.stepsStore.set(missionId, filteredSteps);
    this.logger.log(`✅ Step ${stepId} supprimé`, 'MissionsService');
  }

  // Methods for reports with in-memory storage
  async getReportsForMission(missionId: string): Promise<any[]> {
    await this.findOne(missionId);
    return this.reportsStore.get(missionId) || [];
  }

  async addReport(missionId: string, reportData: any): Promise<any> {
    await this.findOne(missionId);
    
    const reports = this.reportsStore.get(missionId) || [];
    const newReport = {
      id: `report-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      ...reportData,
      missionId,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    
    reports.push(newReport);
    this.reportsStore.set(missionId, reports);
    
    this.logger.log(`✅ Report créé pour mission ${missionId}`, 'MissionsService');
    return newReport;
  }

  async updateReport(missionId: string, reportId: string, reportData: any): Promise<any> {
    await this.findOne(missionId);
    
    const reports = this.reportsStore.get(missionId) || [];
    const reportIndex = reports.findIndex(r => r.id === reportId);
    
    if (reportIndex === -1) {
      throw new NotFoundException(`Report ${reportId} non trouvé`);
    }
    
    reports[reportIndex] = {
      ...reports[reportIndex],
      ...reportData,
      updatedAt: new Date(),
    };
    
    this.reportsStore.set(missionId, reports);
    return reports[reportIndex];
  }

  async deleteReport(missionId: string, reportId: string): Promise<void> {
    await this.findOne(missionId);
    
    const reports = this.reportsStore.get(missionId) || [];
    const filteredReports = reports.filter(r => r.id !== reportId);
    
    this.reportsStore.set(missionId, filteredReports);
    this.logger.log(`✅ Report ${reportId} supprimé`, 'MissionsService');
  }
}
