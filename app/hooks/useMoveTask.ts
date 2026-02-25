"use client";
import {
  useMutation,
  useQueryClient,
  InfiniteData,
} from "@tanstack/react-query";
import {
  moveTaskApi,
  reorderTaskApi,
  PAGE_SIZE,
  PagedTasks,
} from "@/api/boardDataApi";
import { Task } from "@/types";

type ColumnCache = InfiniteData<PagedTasks>;

function updateColumnCache(
  old: ColumnCache | undefined,
  updater: (tasks: Task[]) => Task[],
): ColumnCache | undefined {
  if (!old) return old;
  const allTasks = old.pages.flatMap((p) => p.tasks);
  const updated = updater(allTasks);
  const newPages = old.pages.map((page, i) => ({
    ...page,
    tasks: updated.slice(i * PAGE_SIZE, (i + 1) * PAGE_SIZE),
  }));
  return { ...old, pages: newPages };
}

export function useMoveTask() {
  const queryClient = useQueryClient();

  const { mutate: moveTask } = useMutation({
    mutationFn: ({
      taskId,
      fromCol,
      toCol,
      toIndex,
    }: {
      taskId: string;
      fromCol: string;
      toCol: string;
      toIndex: number;
    }) => moveTaskApi(taskId, fromCol, toCol, toIndex),

    onMutate: async ({ taskId, fromCol, toCol }) => {
      await queryClient.cancelQueries({ queryKey: ["column", fromCol] });
      await queryClient.cancelQueries({ queryKey: ["column", toCol] });

      const previousFrom = queryClient.getQueryData<ColumnCache>([
        "column",
        fromCol,
      ]);
      const previousTo = queryClient.getQueryData<ColumnCache>([
        "column",
        toCol,
      ]);

      const task = previousFrom?.pages
        .flatMap((p) => p.tasks)
        .find((t) => t.id === taskId);

      queryClient.setQueryData<ColumnCache>(["column", fromCol], (old) =>
        updateColumnCache(old, (tasks) => tasks.filter((t) => t.id !== taskId)),
      );

      if (task) {
        queryClient.setQueryData<ColumnCache>(["column", toCol], (old) =>
          updateColumnCache(old, (tasks) => [...tasks, task]),
        );
      }

      return { previousFrom, previousTo };
    },

    onError: (_err, { fromCol, toCol }, context) => {
      if (context?.previousFrom) {
        queryClient.setQueryData(["column", fromCol], context.previousFrom);
      }
      if (context?.previousTo) {
        queryClient.setQueryData(["column", toCol], context.previousTo);
      }
    },

    onSuccess: (_data, { fromCol, toCol }) => {
      queryClient.invalidateQueries({ queryKey: ["column", fromCol] });
      queryClient.invalidateQueries({ queryKey: ["column", toCol] });
    },
  });

  const { mutate: reorderTask } = useMutation({
    mutationFn: ({
      columnId,
      fromIndex,
      toIndex,
    }: {
      columnId: string;
      fromIndex: number;
      toIndex: number;
    }) => reorderTaskApi(columnId, fromIndex, toIndex),

    onMutate: async ({ columnId, fromIndex, toIndex }) => {
      await queryClient.cancelQueries({ queryKey: ["column", columnId] });

      const previous = queryClient.getQueryData<ColumnCache>([
        "column",
        columnId,
      ]);

      queryClient.setQueryData<ColumnCache>(["column", columnId], (old) =>
        updateColumnCache(old, (tasks) => {
          const reordered = [...tasks];
          const [moved] = reordered.splice(fromIndex, 1);
          reordered.splice(toIndex, 0, moved);
          return reordered;
        }),
      );

      return { previous };
    },

    onError: (_err, { columnId }, context) => {
      if (context?.previous) {
        queryClient.setQueryData(["column", columnId], context.previous);
      }
    },

    onSuccess: (_data, { columnId }) => {
      queryClient.invalidateQueries({ queryKey: ["column", columnId] });
    },
  });

  return { moveTask, reorderTask };
}
