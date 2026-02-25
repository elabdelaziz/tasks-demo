"use client";
import { Box } from "@mui/material";
import Nav from "./components/Nav";
import Columns from "./components/Columns";

export default function Home() {
  return (
    <Box
      component="div"
      sx={{ display: "flex", flexDirection: "column", height: "100vh" }}
    >
      <Nav />
      <Box
        sx={{
          position: "relative",
          display: "flex",
          flexGrow: 1,
          overflow: "hidden",
          bgcolor: "secondary.main",
        }}
      >
        <Box
          component="main"
          sx={{
            flexGrow: 1,
            overflowY: "scroll",
            height: "100%",
            color: "white",
          }}
        >
          <Columns />
        </Box>
      </Box>
    </Box>
  );
}
