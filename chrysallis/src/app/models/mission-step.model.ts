export interface MissionStep {
    id: string;
    description: string;
    status: string;
    agentAssigned: string;
    location?: string;
    startDate?: Date;
    endDate?: Date;
    createdAt: Date;
    updatedAt: Date;
}
