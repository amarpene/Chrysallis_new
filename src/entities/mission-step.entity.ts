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
