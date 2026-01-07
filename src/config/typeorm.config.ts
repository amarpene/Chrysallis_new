import { DataSource } from 'typeorm';
import { Mission } from '../entities/mission.entity';
import { MissionStep } from '../entities/mission-step.entity';
import { MissionReport } from '../entities/mission-report.entity';
import { MissionAlert } from '../entities/mission-alert.entity';
import { User } from '../entities/user.entity';

export default new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5433', 10),
  username: process.env.DB_USERNAME || 'operations_user',
  password: process.env.DB_PASSWORD || 'operations_password',
  database: process.env.DB_DATABASE || 'operations_db',
  entities: [Mission, MissionStep, MissionReport, MissionAlert, User],
  migrations: ['src/migrations/*.ts'],
  synchronize: true, // Auto-sync in development
  logging: process.env.NODE_ENV === 'development',
});

