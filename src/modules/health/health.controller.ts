import { Controller, Get } from '@nestjs/common';
import {
    HealthCheckService,
    HttpHealthIndicator,
    TypeOrmHealthIndicator,
    MemoryHealthIndicator,
    DiskHealthIndicator,
    HealthCheck,
} from '@nestjs/terminus';

@Controller('health')
export class HealthController {
    constructor(
        private health: HealthCheckService,
        private http: HttpHealthIndicator,
        private db: TypeOrmHealthIndicator,
        private memory: MemoryHealthIndicator,
        private disk: DiskHealthIndicator,
    ) { }

    @Get()
    @HealthCheck()
    check() {
        return this.health.check([
            // Database health check
            () => this.db.pingCheck('database', { timeout: 1500 }),

            // Memory health check (heap should not exceed 300MB)
            () => this.memory.checkHeap('memory_heap', 300 * 1024 * 1024),

            // Memory RSS check (should not exceed 300MB)
            () => this.memory.checkRSS('memory_rss', 300 * 1024 * 1024),

            // Disk health check (should have at least 50% free disk space)
            () =>
                this.disk.checkStorage('disk', {
                    path: '/',
                    thresholdPercent: 0.5,
                }),
        ]);
    }

    @Get('simple')
    simpleCheck() {
        return {
            status: 'ok',
            timestamp: new Date().toISOString(),
            uptime: process.uptime(),
        };
    }

    @Get('database')
    @HealthCheck()
    checkDatabase() {
        return this.health.check([
            () => this.db.pingCheck('database', { timeout: 1500 }),
        ]);
    }
}
