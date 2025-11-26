import {
    Entity,
    PrimaryGeneratedColumn,
    Column,
    CreateDateColumn,
    UpdateDateColumn,
    ManyToOne,
    JoinColumn,
  } from 'typeorm';
  import { Mission } from './mission.entity';
  
  export enum StepStatus {
    PLANNED = 'planned',
    IN_PROGRESS = 'in_progress',
    COMPLETED = 'completed',
    CANCELLED = 'cancelled',
  }
  
  @Entity('mission_steps')
  export class Step {
    @PrimaryGeneratedColumn('uuid')
    id: string;
  
    @Column({ type: 'varchar', length: 255 })
    title: string;
  
    @Column({ type: 'text', nullable: true })
    description: string;
  
    @Column({
      type: 'varchar',
      length: 50,
      default: StepStatus.PLANNED,
    })
    status: StepStatus;
  
    @Column({ type: 'int', default: 0 })
    order: number;
  
    @Column({ type: 'varchar', length: 255, name: 'agent_assignee', nullable: true })
    agentAssignee: string;
  
    @Column({ type: 'varchar', length: 255, nullable: true })
    location: string;
  
    @Column({ type: 'date', name: 'start_date', nullable: true })
    startDate: Date;
  
    @Column({ type: 'date', name: 'end_date', nullable: true })
    endDate: Date;
  
    @CreateDateColumn({ name: 'created_at' })
    createdAt: Date;
  
    @UpdateDateColumn({ name: 'updated_at' })
    updatedAt: Date;
  
    @Column({ type: 'uuid', name: 'mission_id' })
    missionId: string;
  
    @ManyToOne(() => Mission, (mission) => mission.id, {
      onDelete: 'CASCADE',
    })
    @JoinColumn({ name: 'mission_id' })
    mission: Mission;
  }
  