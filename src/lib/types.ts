export interface Task {
  id: string;
  title: string;
  timeToComplete: number; // in minutes
  deadline: Date;
  createdAt: Date;
  status: 'pending' | 'completed' | 'failed';
}
