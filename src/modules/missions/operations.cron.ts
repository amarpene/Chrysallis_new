import { Injectable, Inject, Logger, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, LessThan, In } from 'typeorm';
import { Mission } from '../../entities/mission.entity';
import { MissionStatus } from '../../entities/mission-status.enum';
import { MissionStep } from '../../entities/mission-step.entity';
import { MissionReport } from '../../entities/mission-report.entity';
import { MissionAlert, AlertTargetType } from '../../entities/mission-alert.entity';
import { WINSTON_MODULE_PROVIDER } from 'nest-winston';

@Injectable()
export class OperationsCronService implements OnModuleInit, OnModuleDestroy {
    private timers: NodeJS.Timeout[] = [];

    constructor(
        @InjectRepository(Mission) private missions: Repository<Mission>,
        @InjectRepository(MissionStep) private steps: Repository<MissionStep>,
        @InjectRepository(MissionReport) private reports: Repository<MissionReport>,
        @InjectRepository(MissionAlert) private alerts: Repository<MissionAlert>,
        @Inject(WINSTON_MODULE_PROVIDER) private readonly logger: Logger,
    ) { }

    onModuleInit() {
        // Run daily at ~01:00
        const msDay = 24 * 60 * 60 * 1000;
        this.timers.push(setInterval(() => this.cleanupOldRecords().catch(() => { }), msDay));
        // Run daily at ~02:00
        this.timers.push(setInterval(() => this.createOverdueAlerts().catch(() => { }), msDay));

        // Also run once shortly after boot
        setTimeout(() => this.cleanupOldRecords().catch(() => { }), 30_000);
        setTimeout(() => this.createOverdueAlerts().catch(() => { }), 60_000);
    }

    onModuleDestroy() {
        this.timers.forEach(t => clearInterval(t));
    }

    async cleanupOldRecords() {
        const cutoff = new Date();
        cutoff.setFullYear(cutoff.getFullYear() - 1);
        const terminal = [MissionStatus.COMPLETED, MissionStatus.CANCELLED];

        const oldMissions = await this.missions.find({ where: { status: In(terminal), updatedAt: LessThan(cutoff) } });
        if (oldMissions.length) {
            await this.missions.remove(oldMissions);
            this.logger.log(`🧹 Purge missions: ${oldMissions.length}`, 'OperationsCron');
        }

        // Remove reports older than cutoff whose mission or step is terminal
        const oldReports = await this.reports
            .createQueryBuilder('report')
            .leftJoin('report.missionStep', 'step')
            .leftJoin('report.mission', 'mission')
            .where('report.updated_at < :cutoff', { cutoff })
            .andWhere('(mission.status IN (:...terminal) OR step.status IN (:...terminal))', { terminal })
            .getMany();

        if (oldReports.length) {
            await this.reports.remove(oldReports);
            this.logger.log(`🧹 Purge reports: ${oldReports.length}`, 'OperationsCron');
        }
    }

    async createOverdueAlerts() {
        const now = new Date();

        const overdueMissions = await this.missions.find({ where: { status: MissionStatus.IN_PROGRESS, endDate: LessThan(now) } });
        for (const m of overdueMissions) {
            const exist = await this.alerts.findOne({ where: { targetType: AlertTargetType.MISSION, mission: { id: m.id } }, relations: ['mission'] });
            if (!exist) {
                await this.alerts.save(this.alerts.create({ targetType: AlertTargetType.MISSION, mission: m, message: `Mission en retard: ${m.title}` }));
                this.logger.warn(`⚠️ Alerte mission en retard: ${m.title}`, 'OperationsCron');
            }
        }

        const overdueSteps = await this.steps.find({ where: { status: MissionStatus.IN_PROGRESS, endDate: LessThan(now) }, relations: ['mission'] });
        for (const s of overdueSteps) {
            const exist = await this.alerts.findOne({ where: { targetType: AlertTargetType.STEP, step: { id: s.id } }, relations: ['step'] });
            if (!exist) {
                await this.alerts.save(this.alerts.create({ targetType: AlertTargetType.STEP, step: s, mission: s.mission, message: `Etape en retard pour mission ${s.mission?.title ?? ''}`.trim() }));
                this.logger.warn(`⚠️ Alerte étape en retard: ${s.id}`, 'OperationsCron');
            }
        }
    }
}
