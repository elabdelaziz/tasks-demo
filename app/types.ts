export interface Task {
  id: string;
  title: string;
  description?: string;
  priority?: string;
  assignee?: string;
}

export type BoardData = Record<string, Task[]>;
