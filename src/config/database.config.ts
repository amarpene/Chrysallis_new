import { TypeOrmModuleOptions } from '@nestjs/typeorm';
import { Mission } from '../entities/mission.entity';
import { MissionDetail } from '../entities/mission-detail.entity';
import { MissionReport } from '../entities/mission-report.entity';

export const databaseConfig: TypeOrmModuleOptions = {
  type: 'postgres',
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432', 10),
  username: process.env.DB_USERNAME || 'operations_user',
  password: process.env.DB_PASSWORD || 'operations_password',
  database: process.env.DB_DATABASE || 'operations_db',
  entities: [Mission, MissionDetail, MissionReport],
  synchronize: true, // Auto-sync in development
  logging: process.env.NODE_ENV === 'development',
};

