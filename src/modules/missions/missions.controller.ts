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

  // Steps endpoints
  @Get(':id/steps')
  async getSteps(@Param('id') missionId: string) {
    return this.missionsService.getStepsForMission(missionId);
  }

  @Post(':id/steps')
  async addStep(@Param('id') missionId: string, @Body() stepData: any) {
    return this.missionsService.addStep(missionId, stepData);
  }

  @Patch(':id/steps/:stepId')
  async updateStep(
    @Param('id') missionId: string,
    @Param('stepId') stepId: string,
    @Body() stepData: any,
  ) {
    return this.missionsService.updateStep(missionId, stepId, stepData);
  }

  @Delete(':id/steps/:stepId')
  @HttpCode(HttpStatus.NO_CONTENT)
  async deleteStep(
    @Param('id') missionId: string,
    @Param('stepId') stepId: string,
  ) {
    await this.missionsService.deleteStep(missionId, stepId);
  }

  // Reports endpoints
  @Get(':id/reports')
  async getReports(@Param('id') missionId: string) {
    return this.missionsService.getReportsForMission(missionId);
  }

  @Post(':id/reports')
  async addReport(@Param('id') missionId: string, @Body() reportData: any) {
    return this.missionsService.addReport(missionId, reportData);
  }

  @Patch(':id/reports/:reportId')
  async updateReport(
    @Param('id') missionId: string,
    @Param('reportId') reportId: string,
    @Body() reportData: any,
  ) {
    return this.missionsService.updateReport(missionId, reportId, reportData);
  }

  @Delete(':id/reports/:reportId')
  @HttpCode(HttpStatus.NO_CONTENT)
  async deleteReport(
    @Param('id') missionId: string,
    @Param('reportId') reportId: string,
  ) {
    await this.missionsService.deleteReport(missionId, reportId);
  }
}

