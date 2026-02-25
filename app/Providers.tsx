"use client";

import { ThemeProvider } from "@mui/material";
import theme from "@/theme";
import { AppRouterCacheProvider } from "@mui/material-nextjs/v13-appRouter";
import { ReactNode } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { SearchProvider } from "./context/SearchContext";

const Providers = ({ children }: { children: ReactNode }) => {
  const queryClient = new QueryClient();
  return (
    <AppRouterCacheProvider>
      <QueryClientProvider client={queryClient}>
        <SearchProvider>
          <ThemeProvider theme={theme}>{children}</ThemeProvider>
        </SearchProvider>
      </QueryClientProvider>
    </AppRouterCacheProvider>
  );
};

export default Providers;
