"use client";
import { useState, useRef } from "react";
import { Box } from "@mui/material";
import { DragDropProvider } from "@dnd-kit/react";
import { move } from "@dnd-kit/helpers";
import { useQueryClient, InfiniteData } from "@tanstack/react-query";
import { useMoveTask } from "@/hooks/useMoveTask";
import SingleColumn from "./SingleColumn";
import { PAGE_SIZE, PagedTasks } from "@/api/boardDataApi";
import { Task } from "@/types";

const COLUMN_ORDER = ["backlog", "todo", "inProgress", "review", "done"];

type ColumnCache = InfiniteData<PagedTasks>;
type DragItems = Record<string, Task[]> | null;

export default function Columns() {
  const queryClient = useQueryClient();
  const { moveTask, reorderTask } = useMoveTask();
  const [dragItems, setDragItems] = useState<DragItems>(null);
  const previousItems = useRef<Record<string, Task[]>>({});

  function getCacheItems(columnId: string): Task[] {
    const cache = queryClient.getQueryData<ColumnCache>(["column", columnId]);
    return cache?.pages.flatMap((p) => p.tasks) ?? [];
  }

  function writeCacheItems(columnId: string, tasks: Task[]) {
    queryClient.setQueryData<ColumnCache>(["column", columnId], (old) => {
      if (!old) return old;
      const newPages = old.pages.map((page, i) => ({
        ...page,
        tasks: tasks.slice(i * PAGE_SIZE, (i + 1) * PAGE_SIZE),
        total: tasks.length,
      }));
      return { ...old, pages: newPages };
    });
  }

  return (
    <DragDropProvider
      onDragStart={() => {
        const snapshot: Record<string, Task[]> = {};
        COLUMN_ORDER.forEach((colId) => {
          snapshot[colId] = getCacheItems(colId);
        });
        previousItems.current = snapshot;
        setDragItems(snapshot);
      }}
      onDragOver={(event) => {
        const { source } = event.operation;
        if (!source) return;

        setDragItems((current) => move(current ?? {}, event));
      }}
      onDragEnd={(event) => {
        const { source, target } = event.operation;

        if (event.canceled) {
          setDragItems(null);
          return;
        }

        if (!source || !target || !dragItems) {
          setDragItems(null);
          return;
        }

        const sourceColId: string = source.data?.columnId;
        const targetColId: string =
          target.data?.columnId ?? (target.id as string);

        COLUMN_ORDER.forEach((colId) => {
          if (dragItems[colId]) {
            writeCacheItems(colId, dragItems[colId]);
          }
        });

        setDragItems(null);

        if (sourceColId !== targetColId) {
          moveTask({
            taskId: source.data.task.id,
            fromCol: sourceColId,
            toCol: targetColId,
            toIndex: target.data?.index ?? 0,
          });
        } else {
          const fromIndex: number = source.data?.index ?? 0;
          const toIndex: number = target.data?.index ?? 0;
          if (fromIndex !== toIndex) {
            reorderTask({ columnId: sourceColId, fromIndex, toIndex });
          }
        }
      }}
    >
      <Box
        sx={{
          display: "flex",
          gap: 2,
          p: 3,
          overflowX: "auto",
          height: "100%",
          alignItems: "flex-start",
          "&::-webkit-scrollbar": { height: 6 },
          "&::-webkit-scrollbar-track": { bgcolor: "transparent" },
          "&::-webkit-scrollbar-thumb": { bgcolor: "divider", borderRadius: 3 },
        }}
      >
        {COLUMN_ORDER.map((colId) => (
          <SingleColumn
            key={colId}
            id={colId}
            dragTasks={dragItems?.[colId] ?? null}
          />
        ))}
      </Box>
    </DragDropProvider>
  );
}
