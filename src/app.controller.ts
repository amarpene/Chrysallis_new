import { Controller, Get } from '@nestjs/common';

@Controller()
export class AppController {
    @Get()
    getApiInfo() {
        return {
            name: 'Chrysallis Operations API',
            version: '1.0.0',
            description: 'Service de gestion des opérations pour agence de renseignement',
            endpoints: {
                missions: '/missions',
                reports: '/reports',
            },
            documentation: 'https://github.com/amarpene/chrysallis',
        };
    }

    @Get('health')
    healthCheck() {
        return {
            status: 'ok',
            timestamp: new Date().toISOString(),
        };
    }
}
