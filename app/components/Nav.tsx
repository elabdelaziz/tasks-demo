import {
  AppBar,
  Toolbar,
  Typography,
  Box,
  alpha,
  InputBase,
} from "@mui/material";
// import MenuIcon from "@mui/icons-material/Menu";
import ManageSearchIcon from "@mui/icons-material/ManageSearch";
import { useSearchContext } from "@/context/SearchContext";
import ClearIcon from "@mui/icons-material/Clear";

const Nav = () => {
  const { query, setQuery } = useSearchContext();
  return (
    <AppBar position="static">
      <Toolbar>
        <Typography variant="h6" sx={{ flexGrow: 1 }}>
          Task Manager
        </Typography>
        <Box
          sx={{
            position: "relative",
            borderRadius: 2,
            bgcolor: (theme) => alpha(theme.palette.common.white, 0.15),
            "&:hover": {
              bgcolor: (theme) => alpha(theme.palette.common.white, 0.25),
            },
            ml: "auto",
            width: { xs: "100%", sm: 280 },
            transition: "width 0.3s, background-color 0.2s",
            "&:focus-within": {
              width: { sm: 360 },
              bgcolor: (theme) => alpha(theme.palette.common.white, 0.25),
            },
          }}
        >
          <Box
            sx={{
              position: "absolute",
              inset: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: 40,
              pointerEvents: "none",
            }}
          >
            <ManageSearchIcon sx={{ fontSize: 20 }} />
          </Box>
          <InputBase
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search tasks…"
            inputProps={{ "aria-label": "search tasks" }}
            sx={{
              color: "inherit",
              width: "100%",
              "& .MuiInputBase-input": {
                pl: 5,
                pr: query ? 4 : 2,
                py: 1,
                fontSize: "0.875rem",
              },
            }}
          />
          {query && (
            <Box
              onClick={() => setQuery("")}
              sx={{
                position: "absolute",
                right: 8,
                top: "50%",
                transform: "translateY(-50%)",
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                color: "inherit",
                opacity: 0.7,
                "&:hover": { opacity: 1 },
              }}
            >
              <ClearIcon sx={{ fontSize: 18 }} />
            </Box>
          )}
        </Box>
      </Toolbar>
    </AppBar>
  );
};

export default Nav;
