
import { z } from 'zod';

// This is the structure of the /users/{uid} document
export type UserRole = {
    uid: string | null;
    email: string;
    role: 'agency' | 'worker' | 'client';
    agencyId: string;  // For workers and clients, the agency they belong to. For agencies, their own ID.
    entityId: string;  // The ID of the corresponding document (e.g., workerId, clientId) in the agency's subcollection.
};

export type Agency = {
    id: string;
    name: string;
    email: string;
    phone: string;
    address: string;
    ownerFirstName: string;
    ownerLastName: string;
    industry: string;
    website?: string;
};

export type Worker = {
    id: string;
    agencyId: string;
    firstName: string;
    lastName: string;
    email: string;
    phone?: string;
    skills?: string[];
    hourlyRate?: number;
};

export type Client = {
    id: string;
    agencyId: string;
    name: string;
    address: string;
    contactPerson?: string;
    contactEmail?: string;
    contactPhone?: string;
};

export type Task = {
    id: string;
    clientId: string;
    workerId: string;
    agencyId: string;
    description: string;
    startTime: string; 
    endTime: string;
    status: 'scheduled' | 'in progress' | 'completed';
    requiredSkills?: string[];
    equipmentIds?: string[];
};

export type Timesheet = {
    id: string;
    workerId: string;
    agencyId: string;
    taskId: string;
    startTime: string;
    endTime: string;
    hoursWorked: number;
    approved: boolean;
    invoiced?: boolean; // To track if it has been included in an invoice
};
    
export type Feedback = {
    id: string;
    agencyId: string;
    clientId: string;
    workerId: string;
    taskId: string;
    rating: number;
    review?: string;
    createdAt: string;
};

export type Certification = {
    id: string;
    agencyId: string;
    workerId: string;
    name: string;
    issuingOrganization: string;
    issueDate: string;
    expirationDate?: string;
    documentUrl?: string;
};
    
export type Equipment = {
    id: string;
    agencyId: string;
    name: string;
    category: string;
    serialNumber?: string;
    purchaseDate?: string;
    lastMaintenance?: string;
    nextMaintenance?: string;
    status: 'Available' | 'In Use' | 'Under Maintenance';
};

export type Invoice = {
    id: string;
    agencyId: string;
    clientId: string;
    timesheetIds: string[];
    workerEarnings: number;
    platformCommission: number;
    transactionFee: number;
    totalAmount: number;
    status: 'Draft' | 'Sent' | 'Paid';
    issueDate: string;
    dueDate: string;
}

// AI Worker Matching Schemas
const WorkerSchemaForAI = z.object({
  id: z.string(),
  agencyId: z.string(),
  firstName: z.string(),
  lastName: z.string(),
  email: z.string().email(),
  phone: z.string().optional(),
  skills: z.array(z.string()).optional(),
});

const TaskSchemaForAI = z.object({
  clientId: z.string(),
  description: z.string(),
  requiredSkills: z.array(z.string()).optional(),
});

export const MatchWorkerInputSchema = z.object({
  task: TaskSchemaForAI,
  workers: z.array(WorkerSchemaForAI),
});
export type MatchWorkerInput = z.infer<typeof MatchWorkerInputSchema>;


export const WorkerMatchSchema = z.object({
  worker: WorkerSchemaForAI,
  score: z.number().min(0).max(1).describe('The match score, from 0.0 to 1.0.'),
  reason: z.string().describe('A brief explanation for why the worker is a good match.'),
});
export type WorkerMatch = z.infer<typeof WorkerMatchSchema>;

export const MatchWorkerOutputSchema = WorkerMatchSchema.nullable();
export type MatchWorkerOutput = z.infer<typeof MatchWorkerOutputSchema>;
