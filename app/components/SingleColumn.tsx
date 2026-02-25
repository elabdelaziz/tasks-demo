"use client";

import { useRef, useEffect } from "react";
import {
  Box,
  Typography,
  Paper,
  Chip,
  IconButton,
  CircularProgress,
  Skeleton,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import { useDroppable } from "@dnd-kit/react";
import { CollisionPriority } from "@dnd-kit/abstract";
import Task from "./Task";
import { useColumnQuery } from "@/hooks/useColumnQuery";
import { Task as TaskType } from "@/types";
import { useSearchContext } from "@/context/SearchContext";

const COLUMN_CONFIG: Record<string, { label: string; color: string }> = {
  backlog: { label: "Backlog", color: "#94a3b8" },
  todo: { label: "Todo", color: "#60a5fa" },
  inProgress: { label: "In Progress", color: "#f59e0b" },
  review: { label: "Review", color: "#a78bfa" },
  done: { label: "Done", color: "#34d399" },
};

interface ColumnProps {
  id: string;
  dragTasks: TaskType[] | null;
}

export default function SingleColumn({ id, dragTasks }: ColumnProps) {
  const { debouncedQuery } = useSearchContext();
  const config = COLUMN_CONFIG[id] ?? { label: id, color: "#94a3b8" };
  const {
    tasks: cachedTasks,
    total,
    isLoading,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
    addTask,
  } = useColumnQuery(id);

  const tasks = dragTasks ?? cachedTasks;

  const filteredTasks = debouncedQuery
    ? tasks.filter(
        (task) =>
          task.title.toLowerCase().includes(debouncedQuery) ||
          task.description?.toLowerCase().includes(debouncedQuery),
      )
    : tasks;

  const { ref, isDropTarget } = useDroppable({
    id,
    data: { columnId: id },
    collisionPriority: CollisionPriority.Low,
  });

  const sentinelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasNextPage && !isFetchingNextPage) {
          fetchNextPage();
        }
      },
      { threshold: 0.1 },
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  return (
    <Paper
      elevation={0}
      sx={{
        width: 280,
        minWidth: 280,
        display: "flex",
        flexDirection: "column",
        maxHeight: "100%",
        borderRadius: 3,
        border: "1px solid",
        borderColor: isDropTarget ? config.color : "divider",
        bgcolor: isDropTarget ? `${config.color}10` : "background.paper",
        transition: "border-color 0.2s, background-color 0.2s",
      }}
    >
      {/* Header */}
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          px: 2,
          py: 1.5,
          borderBottom: "1px solid",
          borderColor: "divider",
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <Box
            sx={{
              width: 10,
              height: 10,
              borderRadius: "50%",
              bgcolor: config.color,
            }}
          />
          <Typography variant="subtitle2" fontWeight={600}>
            {config.label}
          </Typography>
          <Chip
            label={total}
            size="small"
            sx={{
              height: 20,
              fontSize: "0.7rem",
              bgcolor: `${config.color}22`,
              color: config.color,
              fontWeight: 700,
              "& .MuiChip-label": { px: 1 },
            }}
          />
        </Box>
        <IconButton
          size="small"
          onClick={() => addTask()}
          sx={{ color: "text.secondary" }}
        >
          <AddIcon fontSize="small" />
        </IconButton>
      </Box>

      {/* Task list */}
      <Box
        ref={ref}
        sx={{
          flex: 1,
          overflowY: "auto",
          p: 1.5,
          display: "flex",
          flexDirection: "column",
          gap: 1,
          minHeight: 80,
          "&::-webkit-scrollbar": { width: 4 },
          "&::-webkit-scrollbar-track": { bgcolor: "transparent" },
          "&::-webkit-scrollbar-thumb": { bgcolor: "divider", borderRadius: 2 },
        }}
      >
        {isLoading && (
          <>
            {[...Array(3)].map((_, i) => (
              <Skeleton
                key={i}
                variant="rounded"
                height={72}
                sx={{ borderRadius: 2 }}
              />
            ))}
          </>
        )}

        {filteredTasks.map((task, index) => (
          <Task
            key={task.id}
            task={task}
            columnId={id}
            index={index}
            accentColor={config.color}
          />
        ))}

        <div ref={sentinelRef} style={{ height: 1 }} />

        {isFetchingNextPage && (
          <Box sx={{ display: "flex", justifyContent: "center", py: 1 }}>
            <CircularProgress size={18} />
          </Box>
        )}

        {!isLoading && filteredTasks.length === 0 && (
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              height: 80,
              border: "1.5px dashed",
              borderColor: isDropTarget ? config.color : "divider",
              borderRadius: 2,
              color: "text.disabled",
              transition: "border-color 0.2s",
            }}
          >
            <Typography variant="caption">Drop tasks here</Typography>
          </Box>
        )}
      </Box>
    </Paper>
  );
}
