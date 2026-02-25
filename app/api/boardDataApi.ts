import { BoardData, Task } from "@/types";
import { initialBoardData } from "./initialBoardData";

let mockDB: BoardData = structuredClone(initialBoardData);

const delay = (ms: number) => new Promise((res) => setTimeout(res, ms));

export const PAGE_SIZE = 7;

export interface PagedTasks {
  tasks: Task[];
  nextPage: number | undefined;
  total: number;
}

export async function fetchColumnTasks(
  columnId: string,
  page: number,
): Promise<PagedTasks> {
  await delay(500);
  const all = mockDB[columnId] ?? [];
  const start = page * PAGE_SIZE;
  const end = start + PAGE_SIZE;
  const tasks = all.slice(start, end);
  return {
    tasks,
    nextPage: end < all.length ? page + 1 : undefined,
    total: all.length,
  };
}

export async function moveTaskApi(
  taskId: string,
  fromCol: string,
  toCol: string,
  toIndex: number,
): Promise<void> {
  await delay(300);
  const task = mockDB[fromCol].find((t) => t.id === taskId);
  if (!task) throw new Error("Task not found");
  const newFromCol = mockDB[fromCol].filter((t) => t.id !== taskId);
  const newToCol = [...mockDB[toCol]];
  newToCol.splice(toIndex, 0, task);
  mockDB = {
    ...mockDB,
    [fromCol]: newFromCol,
    [toCol]: newToCol,
  };
}
export async function addTaskApi(columnId: string): Promise<Task> {
  await delay(300);
  const newTask: Task = {
    id: `task-${Date.now()}`,
    title: "New Task",
    priority: "medium",
  };
  mockDB[columnId] = [...mockDB[columnId], newTask];
  return newTask;
}

export async function reorderTaskApi(
  columnId: string,
  fromIndex: number,
  toIndex: number,
): Promise<void> {
  await delay(200);
  const col = [...mockDB[columnId]];
  const [moved] = col.splice(fromIndex, 1);
  col.splice(toIndex, 0, moved);
  mockDB[columnId] = col;
}
