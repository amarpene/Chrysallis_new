export interface MissionReport {
    id: string;
    details: string;
    agentAuthor: string;
    missionStepId?: string;
    createdAt: Date;
    updatedAt: Date;
}
