import {
    Injectable,
    NotFoundException,
    BadRequestException,
    Inject,
    Logger,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Step } from '../../entities/step.entity';
import { CreateStepDto } from '../missions/dto/create-step.dto';
import { UpdateStepDto } from '../missions/dto/update-step.dto';
import { WINSTON_MODULE_PROVIDER } from 'nest-winston';

@Injectable()
export class StepsService {
    constructor(
        @InjectRepository(Step)
        private readonly stepRepository: Repository<Step>,
        @Inject(WINSTON_MODULE_PROVIDER) private readonly logger: Logger,
    ) { }

    async create(missionId: string, createStepDto: CreateStepDto): Promise<Step> {
        try {
            this.logger.log(
                `📝 Création d'un step pour la mission ${missionId}: ${createStepDto.title}`,
                'StepsService',
            );

            const step = this.stepRepository.create({
                ...createStepDto,
                missionId,
                startDate: createStepDto.startDate
                    ? new Date(createStepDto.startDate)
                    : null,
                endDate: createStepDto.endDate
                    ? new Date(createStepDto.endDate)
                    : null,
            });

            const saved = await this.stepRepository.save(step);
            this.logger.log(`✅ Step créé avec succès - ID: ${saved.id}`, 'StepsService');
            return saved;
        } catch (error) {
            this.logger.error(
                `❌ Erreur création step: ${error.message}`,
                error.stack,
                'StepsService',
            );
            throw new BadRequestException(
                `Erreur lors de la création du step: ${error.message}`,
            );
        }
    }

    async findAll(): Promise<Step[]> {
        this.logger.log('🔎 Recherche de tous les steps', 'StepsService');
        const steps = await this.stepRepository.find({
            order: { order: 'ASC', createdAt: 'ASC' },
        });
        this.logger.log(`📦 ${steps.length} step(s) trouvé(s)`, 'StepsService');
        return steps;
    }

    async findByMission(missionId: string): Promise<Step[]> {
        this.logger.log(
            `🔎 Recherche des steps pour la mission ${missionId}`,
            'StepsService',
        );
        const steps = await this.stepRepository.find({
            where: { missionId },
            order: { order: 'ASC', createdAt: 'ASC' },
        });
        this.logger.log(
            `📦 ${steps.length} step(s) trouvé(s) pour cette mission`,
            'StepsService',
        );
        return steps;
    }

    async findOne(id: string): Promise<Step> {
        this.logger.log(`🔎 Recherche du step ${id}`, 'StepsService');
        const step = await this.stepRepository.findOne({
            where: { id },
        });

        if (!step) {
            this.logger.warn(`⚠️ Step ${id} non trouvé`, 'StepsService');
            throw new NotFoundException(`Step avec l'ID ${id} non trouvé`);
        }

        this.logger.log(`✅ Step trouvé: ${step.title}`, 'StepsService');
        return step;
    }

    async update(id: string, updateStepDto: UpdateStepDto): Promise<Step> {
        this.logger.log(`📝 Mise à jour du step ${id}`, 'StepsService');
        const step = await this.findOne(id);

        if (updateStepDto.startDate !== undefined) {
            step.startDate = updateStepDto.startDate
                ? new Date(updateStepDto.startDate)
                : null;
        }

        if (updateStepDto.endDate !== undefined) {
            step.endDate = updateStepDto.endDate
                ? new Date(updateStepDto.endDate)
                : null;
        }

        Object.assign(step, updateStepDto);
        const updated = await this.stepRepository.save(step);
        this.logger.log(`✅ Step mis à jour: ${updated.title}`, 'StepsService');
        return updated;
    }

    async remove(id: string): Promise<void> {
        this.logger.log(`🗑️ Suppression du step ${id}`, 'StepsService');
        const step = await this.findOne(id);
        await this.stepRepository.remove(step);
        this.logger.log(`✅ Step supprimé avec succès`, 'StepsService');
    }
}
