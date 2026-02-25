"use client";

import { Paper, Typography, Box } from "@mui/material";
import DragIndicatorIcon from "@mui/icons-material/DragIndicator";
import { useSortable } from "@dnd-kit/react/sortable";
import { Task } from "../types";

interface TaskCardProps {
  task: Task;
  accentColor?: string;
  columnId: string;
  index: number;
}

export default function TaskCard({
  task,
  accentColor = "#60a5fa",
  columnId,
  index,
}: TaskCardProps) {
  const { ref, isDragging } = useSortable({
    id: task.id,
    index,
    data: { task, columnId, index },
  });

  return (
    <Paper
      ref={ref}
      elevation={isDragging ? 6 : 0}
      sx={{
        p: 1.5,
        border: "1px solid",
        borderColor: isDragging ? accentColor : "divider",
        borderRadius: 2,
        opacity: isDragging ? 0.4 : 1,
        cursor: isDragging ? "grabbing" : "grab",
        bgcolor: "background.paper",
        transition: "box-shadow 0.2s, border-color 0.2s, opacity 0.2s",
        userSelect: "none",
        "&:hover": {
          borderColor: accentColor,
        },
      }}
    >
      <Box sx={{ display: "flex", alignItems: "flex-start", gap: 0.5 }}>
        <DragIndicatorIcon
          sx={{
            fontSize: 16,
            color: "text.disabled",
            mt: "2px",
            flexShrink: 0,
          }}
        />
        <Typography
          variant="body2"
          fontWeight={500}
          sx={{ flex: 1, lineHeight: 1.4 }}
        >
          {task.title}
        </Typography>
      </Box>

      {task.description && (
        <Typography
          variant="caption"
          color="text.secondary"
          sx={{ display: "block", mt: 0.5, ml: 2.5, lineHeight: 1.4 }}
        >
          {task.description}
        </Typography>
      )}
    </Paper>
  );
}
