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
