import { DataSource } from 'typeorm';
import { Mission } from '../entities/mission.entity';
import { User } from '../entities/user.entity';

export default new DataSource({
  type: 'postgres',
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432', 10),
  username: process.env.DB_USERNAME || 'operations_user',
  password: process.env.DB_PASSWORD || 'operations_password',
  database: process.env.DB_DATABASE || 'operations_db',
  entities: [Mission, User],
  migrations: ['src/migrations/*.ts'],
  synchronize: true, // Auto-sync in development
  logging: process.env.NODE_ENV === 'development',
});

