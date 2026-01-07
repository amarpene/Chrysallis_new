# Chrysallis Operations - Implémentation des Missions

## Mission #1 : Réaliser le service Operations

### 1. Docker Compose pour Postgres

**Fichier:** `docker-compose.yml`

```yaml
services:
  postgres:
    image: postgres:15-alpine
    container_name: operations-postgres
    environment:
      POSTGRES_USER: operations_user
      POSTGRES_PASSWORD: operations_password
      POSTGRES_DB: operations_db
    ports:
      - "5433:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U operations_user"]
      interval: 10s
      timeout: 5s
      retries: 5

volumes:
  postgres_data:
```

**Objectif:** Créer un conteneur Postgres en développement avec persistance de données via un volume nommé.

---

### 2. Entités TypeORM

#### 2.1 Mission Status Enum

**Fichier:** `src/entities/mission-status.enum.ts`

```typescript
export enum MissionStatus {
  PLANNED = 'PLANNED',
  IN_PROGRESS = 'IN_PROGRESS',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED',
  ABORTED = 'ABORTED',
}
```

**Objectif:** Définir les statuts possibles des missions pour éviter les erreurs de typage.

#### 2.2 Mission Entity

**Fichier:** `src/entities/mission.entity.ts`

```typescript
import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from 'typeorm';
import { MissionStep } from './mission-step.entity';
import { MissionReport } from './mission-report.entity';
import { MissionAlert } from './mission-alert.entity';
import { MissionStatus } from './mission-status.enum';

@Entity('missions')
export class Mission {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 255 })
  title: string;

  @Column({
    type: 'varchar',
    length: 50,
    default: MissionStatus.PLANNED,
  })
  status: MissionStatus;

  @Column({ type: 'varchar', length: 255, name: 'agent_referent' })
  agentReferent: string;

  @Column({ type: 'date', name: 'start_date', nullable: true })
  startDate: Date;

  @Column({ type: 'date', name: 'end_date', nullable: true })
  endDate: Date;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;

  @OneToMany(() => MissionStep, s => s.mission)
  steps: MissionStep[];

  @OneToMany(() => MissionReport, r => r.mission)
  reports: MissionReport[];

  @OneToMany(() => MissionAlert, a => a.mission)
  alerts: MissionAlert[];
}
```

**Objectif:** Créer la table `missions` avec les relations vers les steps, rapports et alertes.

#### 2.3 MissionStep Entity

**Fichier:** `src/entities/mission-step.entity.ts`

```typescript
import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, OneToMany } from 'typeorm';
import { Mission } from './mission.entity';
import { MissionStatus } from './mission-status.enum';
import { MissionReport } from './mission-report.entity';
import { encryptedTransformer } from '../common/encryption.transformer';

@Entity('mission_steps')
export class MissionStep {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column({ type: 'text', transformer: encryptedTransformer })
    description: string;

    @Column({ type: 'varchar', length: 50, default: MissionStatus.PLANNED })
    status: MissionStatus;

    @Column({ type: 'varchar', length: 255, name: 'agent_assigned' })
    agentAssigned: string;

    @Column({ type: 'varchar', length: 255, nullable: true })
    location?: string | null;

    @Column({ type: 'timestamptz', name: 'start_date', nullable: true })
    startDate?: Date | null;

    @Column({ type: 'timestamptz', name: 'end_date', nullable: true })
    endDate?: Date | null;

    @ManyToOne(() => Mission, m => m.steps, { onDelete: 'CASCADE' })
    mission: Mission;

    @OneToMany(() => MissionReport, r => r.missionStep)
    reports: MissionReport[];

    @CreateDateColumn({ name: 'created_at' })
    createdAt: Date;

    @UpdateDateColumn({ name: 'updated_at' })
    updatedAt: Date;
}
```

**Objectif:** Créer la table `mission_steps` avec la description chiffrée via le transformer `encryptedTransformer`.

#### 2.4 MissionReport Entity

**Fichier:** `src/entities/mission-report.entity.ts`

```typescript
import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { Mission } from './mission.entity';
import { MissionStep } from './mission-step.entity';
import { encryptedTransformer } from '../common/encryption.transformer';

@Entity('mission_reports')
export class MissionReport {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column({ type: 'text', transformer: encryptedTransformer })
    details: string;

    @Column({ type: 'varchar', length: 255, name: 'agent_author' })
    agentAuthor: string;

    @ManyToOne(() => Mission, m => m.reports, { onDelete: 'CASCADE' })
    mission: Mission;

    @ManyToOne(() => MissionStep, s => s.reports, { onDelete: 'CASCADE' })
    missionStep: MissionStep;

    @CreateDateColumn({ name: 'created_at' })
    createdAt: Date;

    @UpdateDateColumn({ name: 'updated_at' })
    updatedAt: Date;
}
```

**Objectif:** Créer la table `mission_reports` avec les détails chiffrés.

---

### 3. Routes CRUD pour Missions

#### 3.1 Missions Controller

**Fichier:** `src/modules/missions/missions.controller.ts` (excerpt)

```typescript
@Controller('missions')
export class MissionsController {
  constructor(
    private readonly missionsService: MissionsService,
    @Inject(WINSTON_MODULE_PROVIDER) private readonly logger: Logger,
  ) { }

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() createMissionDto: CreateMissionDto) {
    const mission = await this.missionsService.create(createMissionDto);
    return { message: 'Mission créée avec succès', mission };
  }

  @Get()
  async findAll(@Query('assignedTo') assignedTo?: string) {
    return await this.missionsService.findAll(assignedTo);
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return await this.missionsService.findOne(id);
  }

  @Patch(':id')
  async update(@Param('id') id: string, @Body() updateMissionDto: UpdateMissionDto) {
    const mission = await this.missionsService.update(id, updateMissionDto);
    return { message: 'Mission mise à jour avec succès', mission };
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  async remove(@Param('id') id: string) {
    await this.missionsService.remove(id);
    return { message: 'Mission supprimée avec succès' };
  }
}
```

**Objectif:** Exposer les endpoints CRUD pour les missions.

#### 3.2 Routes CRUD pour Rapports

**Fichier:** `src/modules/missions/missions.controller.ts` (excerpt - Reports endpoints)

```typescript
// Reports endpoints
@Get(':id/reports')
async getReports(@Param('id') missionId: string) {
  return this.missionsService.getReportsForMission(missionId);
}

@Post(':id/reports')
async addReport(@Param('id') missionId: string, @Body() reportData: any) {
  const report = await this.missionsService.addReport(missionId, reportData);
  return { message: 'Rapport créé avec succès', report };
}

@Patch(':id/reports/:reportId')
async updateReport(
  @Param('id') missionId: string,
  @Param('reportId') reportId: string,
  @Body() reportData: any,
) {
  const report = await this.missionsService.updateReport(missionId, reportId, reportData);
  return { message: 'Rapport mis à jour avec succès', report };
}

@Delete(':id/reports/:reportId')
@HttpCode(HttpStatus.OK)
async deleteReport(
  @Param('id') missionId: string,
  @Param('reportId') reportId: string,
) {
  await this.missionsService.deleteReport(missionId, reportId);
  return { message: 'Rapport supprimé avec succès' };
}
```

**Objectif:** Fournir les endpoints CRUD pour les rapports imbriqués sous les missions.

---

## Mission #2 : Solidifier le service Operations

### 1. Chiffrement des Descriptions et Détails

#### 1.1 Encryption Transformer

**Fichier:** `src/common/encryption.transformer.ts`

```typescript
import * as crypto from 'crypto';

const ALGO = 'aes-256-gcm';
const IV_LEN = 12;

function getKey(): Buffer {
    const secret = process.env.ENCRYPTION_KEY || 'dev-default-key-32-bytes-long!!!!';
    return crypto.createHash('sha256').update(secret).digest();
}

export const encryptedTransformer = {
    to: (value?: string | null): string | null | undefined => {
        if (value === null || value === undefined) return value;
        const key = getKey();
        const iv = crypto.randomBytes(IV_LEN);
        const cipher = crypto.createCipheriv(ALGO, key, iv);
        const enc = Buffer.concat([cipher.update(value, 'utf8'), cipher.final()]);
        const tag = cipher.getAuthTag();
        return `${iv.toString('base64')}:${tag.toString('base64')}:${enc.toString('base64')}`;
    },
    from: (value?: string | null): string | null | undefined => {
        if (value === null || value === undefined) return value;
        const [ivB64, tagB64, dataB64] = value.split(':');
        if (!ivB64 || !tagB64 || !dataB64) return value;
        const key = getKey();
        const iv = Buffer.from(ivB64, 'base64');
        const tag = Buffer.from(tagB64, 'base64');
        const data = Buffer.from(dataB64, 'base64');
        const decipher = crypto.createDecipheriv(ALGO, key, iv);
        decipher.setAuthTag(tag);
        const dec = Buffer.concat([decipher.update(data), decipher.final()]);
        return dec.toString('utf8');
    },
};
```

**Utilisation:**
- MissionStep.description utilise `@Column({ type: 'text', transformer: encryptedTransformer })`
- MissionReport.details utilise `@Column({ type: 'text', transformer: encryptedTransformer })`

**Objectif:** Chiffrer automatiquement les données sensibles au niveau de la base de données avec AES-256-GCM.

---

### 2. Logs pour Toutes les Opérations API

#### 2.1 Global Logging Interceptor

**Fichier:** `src/common/logging.interceptor.ts` (excerpt)

```typescript
@Injectable()
export class LoggingInterceptor implements NestInterceptor {
    constructor(
        @Inject(WINSTON_MODULE_PROVIDER) private readonly logger: Logger,
    ) { }

    intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
        const request = context.switchToHttp().getRequest();
        const { method, url, ip } = request;
        const startTime = Date.now();

        this.logger.log(
            `🌐 ➡️  ${method} ${url} | IP: ${ip}`,
            'HTTP',
        );

        return next.handle().pipe(
            tap(() => {
                const response = context.switchToHttp().getResponse();
                const { statusCode } = response;
                const duration = Date.now() - startTime;

                this.logger.log(
                    `🌐 ⬅️  ${method} ${url} | Status: ${statusCode} | ⏱️  ${duration}ms`,
                    'HTTP',
                );
            }),
        );
    }
}
```

**Intégration:** Enregistré globalement dans `src/main.ts`

**Objectif:** Logger tous les appels API avec méthode, URL, adresse IP, statut et durée.

#### 2.2 Service-level Logging

**Fichier:** `src/modules/missions/missions.service.ts` (excerpt)

```typescript
async findAll(assignedTo?: string): Promise<Mission[]> {
    this.logger.log('🔎 Requête DB: SELECT missions', 'MissionsService');
    const where: any = assignedTo ? { agentReferent: assignedTo } : {};
    const missions = await this.missionRepository.find({
      where,
      order: { createdAt: 'DESC' },
    });
    this.logger.log(`💾 DB: ${missions.length} mission(s) trouvée(s)`, 'MissionsService');
    return missions;
}
```

**Objectif:** Logger les opérations critiques à chaque niveau (service, contrôleur).

---

### 3. Health Checks

#### 3.1 Health Check Endpoint

**Fichier:** `src/app.controller.ts`

```typescript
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
```

**Objectif:** Fournir un endpoint `/health` pour vérifier l'état du service et de la base de données.

---

### 4. Cron Jobs

#### 4.1 Cron Service - Purge & Overdue Alerts

**Fichier:** `src/modules/missions/operations.cron.ts`

```typescript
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
                await this.alerts.save(this.alerts.create({ targetType: AlertTargetType.STEP, step: s, message: `Étape en retard: ${s.description}` }));
                this.logger.warn(`⚠️ Alerte étape en retard: ${s.description}`, 'OperationsCron');
            }
        }
    }
}
```

**Objectif:**
1. **Purge:** Supprimer les missions/rapports >1 an avec statut ANNULE/TERMINE
2. **Overdue Alerts:** Créer des alertes pour missions EN_COURS avec endDate dépassée

---

## Résumé des Implémentations

| Mission | Composant | Objectif | Statut |
|---------|-----------|----------|--------|
| #1 | docker-compose.yml | Postgres en conteneur | ✅ |
| #1 | Entités TypeORM | Mission, Step, Report | ✅ |
| #1 | Routes CRUD | Endpoints missions/rapports | ✅ |
| #2 | Encryption Transformer | AES-256-GCM | ✅ |
| #2 | Logging Interceptor | Logs API globaux | ✅ |
| #2 | Health Check | /health endpoint | ✅ |
| #2 | Cron Purge | Suppression >1 an | ✅ |
| #2 | Cron Alerts | Alertes missions en retard | ✅ |
