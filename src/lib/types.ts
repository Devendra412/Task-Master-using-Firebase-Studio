export interface Task {
  id: string;
  title: string;
  deadline?: Date; // Make deadline optional
  createdAt: Date;
  status: 'pending' | 'completed' | 'failed' | 'inprogress';
  type: 'todo' | 'focus';
}
