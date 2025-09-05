export interface Task {
  id: string;
  title: string;
  description: string;
  completed: boolean;
  category: TaskCategory;
  executionDate: string;
  executionTime: string;
  location?: string;
  createdAt: string;
  updatedAt: string;
  status: TaskStatus;
}

export interface TaskCategory {
  id: string;
  name: string;
  color: string;
  count?: number;
}

export type TaskStatus = 'pending' | 'in-progress' | 'completed' | 'cancelled';

export interface CreateTaskInput {
  title: string;
  description: string;
  category: TaskCategory;
  executionDate: string;
  executionTime: string;
  location?: string;
}