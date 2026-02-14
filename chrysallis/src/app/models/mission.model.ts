
import { Status } from './status.enum';

export interface Mission {
  id: string;
  title: string;
  status: Status | string;
  agentReferent: string;
  assignedAgent?: string;
  startDate: string;
  endDate: string;
  createdAt?: string;
  updatedAt?: string;

  // Relations optionnelles
  steps?: any[];
  reports?: any[];
  alerts?: any[];
}
