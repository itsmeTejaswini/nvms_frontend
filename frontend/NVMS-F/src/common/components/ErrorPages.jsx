import { Box, Typography, Button } from "@mui/material";
import { useNavigate } from "react-router-dom";

export function NotFoundPage() {
  const navigate = useNavigate();
  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        minHeight: "100vh",
        textAlign: "center",
        p: 3,
      }}
    >
      <Typography
        variant="h1"
        sx={{ fontWeight: 800, color: "#4f46e5", fontSize: "6rem" }}
      >
        404
      </Typography>
      <Typography
        variant="h5"
        sx={{ fontWeight: 600, mb: 2, color: "#1e293b" }}
      >
        Page Not Found
      </Typography>
      <Typography variant="body2" sx={{ color: "#64748b", mb: 4 }}>
        The page you are looking for doesn't exist or has been moved.
      </Typography>
      <Button
        variant="contained"
        onClick={() => navigate("/dashboard")}
        sx={{ backgroundColor: "#4f46e5" }}
      >
        Go to Dashboard
      </Button>
    </Box>
  );
}

export function ForbiddenPage() {
  const navigate = useNavigate();
  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        minHeight: "100vh",
        textAlign: "center",
        p: 3,
      }}
    >
      <Typography
        variant="h1"
        sx={{ fontWeight: 800, color: "#e11d48", fontSize: "6rem" }}
      >
        403
      </Typography>
      <Typography
        variant="h5"
        sx={{ fontWeight: 600, mb: 2, color: "#1e293b" }}
      >
        Access Denied
      </Typography>
      <Typography variant="body2" sx={{ color: "#64748b", mb: 4 }}>
        You do not have permission to view this module.
      </Typography>
      <Button
        variant="contained"
        onClick={() => navigate("/dashboard")}
        sx={{ backgroundColor: "#4f46e5" }}
      >
        Go to Dashboard
      </Button>
    </Box>
  );
}

export function MaintenancePage() {
  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        minHeight: "100vh",
        textAlign: "center",
        p: 3,
        backgroundColor: "#f8fafc",
      }}
    >
      <Typography
        variant="h4"
        sx={{ fontWeight: 700, mb: 2, color: "#1e293b" }}
      >
        System Under Maintenance
      </Typography>
      <Typography variant="body1" sx={{ color: "#64748b" }}>
        We are performing routine upgrades. Please check back shortly.
      </Typography>
    </Box>
  );
}
