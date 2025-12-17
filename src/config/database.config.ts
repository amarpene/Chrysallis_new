import { TypeOrmModuleOptions } from '@nestjs/typeorm';
import { Mission } from '../entities/mission.entity';
import { MissionDetail } from '../entities/mission-detail.entity';
import { Report } from '../entities/report.entity';
import { Step } from '../entities/step.entity';
import { User } from '../entities/user.entity';

export const databaseConfig: TypeOrmModuleOptions = {
  type: 'postgres',
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432', 10),
  username: process.env.DB_USERNAME || 'operations_user',
  password: process.env.DB_PASSWORD || 'operations_password',
  database: process.env.DB_DATABASE || 'operations_db',
  entities: [Mission, MissionDetail, Report, Step, User],
  synchronize: true, // Activé pour créer les tables (mission_steps, mission_reports, users)
  logging: process.env.NODE_ENV === 'development',
};

