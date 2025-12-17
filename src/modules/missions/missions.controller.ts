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
import { MissionsService } from './missions.service';
import { CreateMissionDto } from './dto/create-mission.dto';
import { UpdateMissionDto } from './dto/update-mission.dto';
import { WINSTON_MODULE_PROVIDER } from 'nest-winston';

@Controller('missions')
export class MissionsController {
  constructor(
    private readonly missionsService: MissionsService,
    @Inject(WINSTON_MODULE_PROVIDER) private readonly logger: Logger,
  ) { }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() createMissionDto: CreateMissionDto) {
    this.logger.log(
      `📝 Création d'une nouvelle mission: ${createMissionDto.title}`,
      'MissionsController',
    );
    const mission = await this.missionsService.create(createMissionDto);
    this.logger.log(
      `✅ Mission créée avec succès - ID: ${mission.id}`,
      'MissionsController',
    );
    return mission;
  }

  @Get()
  async findAll() {
    this.logger.log('📋 Récupération de toutes les missions', 'MissionsController');
    const missions = await this.missionsService.findAll();
    this.logger.log(
      `✅ ${missions.length} mission(s) récupérée(s)`,
      'MissionsController',
    );
    return missions;
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    this.logger.log(`🔍 Recherche de la mission ID: ${id}`, 'MissionsController');
    const mission = await this.missionsService.findOne(id);
    this.logger.log(
      `✅ Mission trouvée: ${mission.title}`,
      'MissionsController',
    );
    return mission;
  }

  @Patch(':id')
  async update(@Param('id') id: string, @Body() updateMissionDto: UpdateMissionDto) {
    this.logger.log(
      `📝 Mise à jour de la mission ID: ${id}`,
      'MissionsController',
    );
    const mission = await this.missionsService.update(id, updateMissionDto);
    this.logger.log(
      `✅ Mission mise à jour: ${mission.title}`,
      'MissionsController',
    );
    return mission;
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param('id') id: string) {
    this.logger.log(
      `🗑️  Suppression de la mission ID: ${id}`,
      'MissionsController',
    );
    await this.missionsService.remove(id);
    this.logger.log(
      `✅ Mission supprimée avec succès`,
      'MissionsController',
    );
  }
}

