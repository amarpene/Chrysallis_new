import { Controller, Get, Inject } from '@nestjs/common';
import { DataSource } from 'typeorm';

@Controller()
export class AppController {
    constructor(@Inject(DataSource) private readonly dataSource: DataSource) { }
    @Get()
    getApiInfo() {
        return {
            name: 'Chrysallis Operations API',
            version: '1.0.0',
            description: 'Service de gestion des opérations pour agence de renseignement',
            endpoints: {
                auth: '/auth',
                missions: '/missions',
                chat: 'ws://localhost:3000 (Socket.IO)',
            },
            documentation: 'https://github.com/amarpene/chrysallis',
        };
    }

    @Get('health')
    async healthCheck() {
        try {
            await this.dataSource.query('SELECT 1');
            return { status: 'ok', db: 'up', timestamp: new Date().toISOString() };
        } catch (e) {
            return { status: 'degraded', db: 'down', error: e?.message ?? 'unknown', timestamp: new Date().toISOString() };
        }
    }
}
