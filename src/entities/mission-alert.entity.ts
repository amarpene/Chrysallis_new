import { Entity, PrimaryGeneratedColumn, Column, ManyToOne, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { Mission } from './mission.entity';
import { MissionStep } from './mission-step.entity';

export enum AlertTargetType { MISSION = 'mission', STEP = 'step' }

@Entity('mission_alerts')
export class MissionAlert {
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @Column({ type: 'enum', enum: AlertTargetType })
    targetType: AlertTargetType;

    @Column({ type: 'text' })
    message: string;

    @ManyToOne(() => Mission, { onDelete: 'CASCADE', nullable: true })
    mission?: Mission | null;

    @ManyToOne(() => MissionStep, { onDelete: 'CASCADE', nullable: true })
    step?: MissionStep | null;

    @CreateDateColumn({ name: 'created_at' })
    createdAt: Date;

    @UpdateDateColumn({ name: 'updated_at' })
    updatedAt: Date;
}
