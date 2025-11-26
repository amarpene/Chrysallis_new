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
  
  @Entity('mission_reports')
  export class Report {
    @PrimaryGeneratedColumn('uuid')
    id: string;
  
    @Column({ type: 'text' })
    details: string;
  
    @Column({ type: 'varchar', length: 255, name: 'agent_writer' })
    agentWriter: string;
  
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
  