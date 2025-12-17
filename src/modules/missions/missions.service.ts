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
    this.logger.log('🔎 Requête DB: SELECT missions avec relations', 'MissionsService');
    const missions = await this.missionRepository.find({
      relations: ['details'],
      order: { createdAt: 'DESC' },
    });
    this.logger.log(`💾 DB: ${missions.length} mission(s) trouvée(s)`, 'MissionsService');
    return missions;
  }

  async findOne(id: string): Promise<Mission> {
    const mission = await this.missionRepository.findOne({
      where: { id },
      relations: ['details'],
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
}
