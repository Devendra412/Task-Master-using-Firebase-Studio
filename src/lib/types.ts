export interface Task {
  id: string;
  title: string;
  deadline: Date;
  createdAt: Date;
  status: 'pending' | 'completed' | 'failed';
}
