import { Injectable, Logger } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, LessThan } from 'typeorm';
import { Mission, MissionStatus } from '../../entities/mission.entity';

@Injectable()
export class TasksService {
    private readonly logger = new Logger(TasksService.name);

    constructor(
        @InjectRepository(Mission)
        private readonly missionRepository: Repository<Mission>,
    ) { }

    // Runs every day at 2:00 AM
    @Cron(CronExpression.EVERY_DAY_AT_2AM)
    async cleanupOldMissions() {
        this.logger.log('Starting cleanup of old completed missions...');

        try {
            const sixMonthsAgo = new Date();
            sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

            const result = await this.missionRepository.delete({
                status: MissionStatus.COMPLETED,
                updatedAt: LessThan(sixMonthsAgo),
            });

            this.logger.log(`Cleanup completed: ${result.affected} missions deleted`);
        } catch (error) {
            this.logger.error('Error during cleanup:', error.message, error.stack);
        }
    }

    // Runs every hour
    @Cron(CronExpression.EVERY_HOUR)
    async updateMissionStatistics() {
        this.logger.log('Updating mission statistics...');

        try {
            const [total, planned, inProgress, completed, cancelled] = await Promise.all([
                this.missionRepository.count(),
                this.missionRepository.count({ where: { status: MissionStatus.PLANNED } }),
                this.missionRepository.count({ where: { status: MissionStatus.IN_PROGRESS } }),
                this.missionRepository.count({ where: { status: MissionStatus.COMPLETED } }),
                this.missionRepository.count({ where: { status: MissionStatus.CANCELLED } }),
            ]);

            this.logger.log(
                `Statistics - Total: ${total}, Planned: ${planned}, In Progress: ${inProgress}, Completed: ${completed}, Cancelled: ${cancelled}`,
            );
        } catch (error) {
            this.logger.error('Error updating statistics:', error.message, error.stack);
        }
    }

    // Runs every 5 minutes
    @Cron(CronExpression.EVERY_5_MINUTES)
    async checkOverdueMissions() {
        this.logger.debug('Checking for overdue missions...');

        try {
            const now = new Date();
            const overdueMissions = await this.missionRepository.find({
                where: {
                    status: MissionStatus.IN_PROGRESS,
                    endDate: LessThan(now),
                },
            });

            if (overdueMissions.length > 0) {
                this.logger.warn(`Found ${overdueMissions.length} overdue missions`);
                // Here you could send notifications, update statuses, etc.
            }
        } catch (error) {
            this.logger.error('Error checking overdue missions:', error.message, error.stack);
        }
    }
}
