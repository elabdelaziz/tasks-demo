"use client";

import {
  useInfiniteQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import { fetchColumnTasks, addTaskApi } from "@/api/boardDataApi";

export function useColumnQuery(columnId: string) {
  const queryClient = useQueryClient();

  const { data, isLoading, isFetchingNextPage, hasNextPage, fetchNextPage } =
    useInfiniteQuery({
      queryKey: ["column", columnId],
      queryFn: ({ pageParam = 0 }) => fetchColumnTasks(columnId, pageParam),
      getNextPageParam: (lastPage) => lastPage.nextPage,
      initialPageParam: 0,
    });

  const tasks = data?.pages.flatMap((page) => page.tasks) ?? [];
  const total = data?.pages[0]?.total ?? 0;

  const { mutate: addTask } = useMutation({
    mutationFn: () => addTaskApi(columnId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["column", columnId] });
    },
  });

  return {
    tasks,
    total,
    isLoading,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
    addTask,
  };
}
