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
import { StepsService } from './steps.service';
import { CreateStepDto } from '../missions/dto/create-step.dto';
import { UpdateStepDto } from '../missions/dto/update-step.dto';
import { WINSTON_MODULE_PROVIDER } from 'nest-winston';

@Controller('missions/:missionId/steps')
export class StepsController {
    constructor(
        private readonly stepsService: StepsService,
        @Inject(WINSTON_MODULE_PROVIDER) private readonly logger: Logger,
    ) { }

    @Post()
    @HttpCode(HttpStatus.CREATED)
    async create(
        @Param('missionId') missionId: string,
        @Body() createStepDto: CreateStepDto,
    ) {
        this.logger.log(
            `📝 Ajout d'un step à la mission ${missionId}`,
            'StepsController',
        );
        this.logger.log(
            `📦 Payload reçu: ${JSON.stringify(createStepDto)}`,
            'StepsController',
        );
        const step = await this.stepsService.create(missionId, createStepDto);
        this.logger.log(`✅ Step créé - ID: ${step.id}`, 'StepsController');
        return step;
    }

    @Get()
    async findAll(@Param('missionId') missionId: string) {
        this.logger.log(
            `📋 Récupération des steps pour la mission ${missionId}`,
            'StepsController',
        );
        const steps = await this.stepsService.findByMission(missionId);
        this.logger.log(`✅ ${steps.length} step(s) récupéré(s)`, 'StepsController');
        return steps;
    }

    @Get(':id')
    async findOne(@Param('id') id: string) {
        this.logger.log(`🔍 Recherche du step ${id}`, 'StepsController');
        const step = await this.stepsService.findOne(id);
        this.logger.log(`✅ Step trouvé: ${step.title}`, 'StepsController');
        return step;
    }

    @Patch(':id')
    async update(@Param('id') id: string, @Body() updateStepDto: UpdateStepDto) {
        this.logger.log(`📝 Mise à jour du step ${id}`, 'StepsController');
        const step = await this.stepsService.update(id, updateStepDto);
        this.logger.log(`✅ Step mis à jour: ${step.title}`, 'StepsController');
        return step;
    }

    @Delete(':id')
    @HttpCode(HttpStatus.NO_CONTENT)
    async remove(@Param('id') id: string) {
        this.logger.log(`🗑️ Suppression du step ${id}`, 'StepsController');
        await this.stepsService.remove(id);
        this.logger.log(`✅ Step supprimé avec succès`, 'StepsController');
    }
}
