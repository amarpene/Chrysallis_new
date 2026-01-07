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

