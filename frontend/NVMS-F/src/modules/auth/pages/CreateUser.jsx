
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";

import { UserService } from "../api/UserApi";

import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Divider,
  Grid,
  MenuItem,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";

import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import PersonAddAlt1Icon from "@mui/icons-material/PersonAddAlt1";
import AutoAwesomeIcon from "@mui/icons-material/AutoAwesome";
import PersonIcon from "@mui/icons-material/Person";
import AdminPanelSettingsIcon from "@mui/icons-material/AdminPanelSettings";
import VpnKeyIcon from "@mui/icons-material/VpnKey";

const INITIAL_USER = {
  empId: "",
  name: "",
  email: "",
  dob: "",
  password: "",
  confirmPassword: "",
  role: "PROJECT_MANAGER",
};

const ROLE_OPTIONS = [
  { value: "SUPERADMIN", label: "Super Admin" },
  { value: "ADMIN", label: "Admin" },
  { value: "PROJECT_MANAGER", label: "Project Manager" },
  { value: "USER", label: "Vendor" },
];

const inputStyles = {
  "& .MuiOutlinedInput-root": {
    borderRadius: "12px",
    backgroundColor: "#ffffff",
    "&:hover fieldset": {
      borderColor: "#818cf8",
    },
    "&.Mui-focused fieldset": {
      borderColor: "#6366f1",
    },
  },
  "& .MuiInputLabel-root.Mui-focused": {
    color: "#4f46e5",
  },
};

const SectionHeader = ({ icon, title, subtitle }) => (
  <Stack direction="row" spacing={1.5} alignItems="center">
    <Box
      sx={{
        width: 44,
        height: 44,
        minWidth: 44,
        borderRadius: "14px",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#eef2ff",
        color: "#4f46e5",
      }}
    >
      {icon}
    </Box>

    <Box>
      <Typography
        variant="h6"
        sx={{ fontWeight: 750, color: "#1e293b" }}
      >
        {title}
      </Typography>

      <Typography variant="body2" color="text.secondary">
        {subtitle}
      </Typography>
    </Box>
  </Stack>
);

export default function CreateUser() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [newUser, setNewUser] = useState(INITIAL_USER);
  const [formError, setFormError] = useState("");

  const createUserMutation = useMutation({
    mutationFn: async (userData) => {
      const payload = { ...userData };
      delete payload.confirmPassword;

      return UserService.createUser(payload);
    },

    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: ["users"],
      });

      navigate("/users", {
        state: {
          successMessage: "User account created successfully.",
        },
      });
    },

    onError: (error) => {
      setFormError(
        error?.response?.data?.message ||
          error?.message ||
          "Failed to create user."
      );
    },
  });

  const handleChange = (field, value) => {
    setNewUser((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setFormError("");

    if (newUser.password !== newUser.confirmPassword) {
      setFormError("Passwords do not match.");
      return;
    }

    if (newUser.password.length < 8) {
      setFormError("Password must contain at least 8 characters.");
      return;
    }

    createUserMutation.mutate(newUser);
  };

  const handleClear = () => {
    setNewUser(INITIAL_USER);
    setFormError("");
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        background:
          "linear-gradient(135deg, #f8fafc 0%, #eef2ff 55%, #f5f3ff 100%)",
        px: { xs: 2, md: 4 },
        py: { xs: 2, md: 3 },
      }}
    >
      <Box sx={{ maxWidth: 1600, mx: "auto" }}>

        {/* PAGE HEADER */}

        <Paper
          elevation={0}
          sx={{
            p: { xs: 2.5, md: 3.5 },
            mb: 3,
            border: "1px solid #e2e8f0",
            borderRadius: "24px",
            backgroundColor: "rgba(255,255,255,0.85)",
            backdropFilter: "blur(16px)",
            boxShadow: "0 4px 20px rgba(15,23,42,0.03)",
          }}
        >
          <Stack
            direction={{ xs: "column", md: "row" }}
            justifyContent="space-between"
            alignItems={{ xs: "flex-start", md: "center" }}
            spacing={2.5}
          >
            <Box>
              <Stack
                direction="row"
                spacing={1}
                alignItems="center"
                sx={{
                  mb: 1.5,
                  color: "#4f46e5",
                  backgroundColor: "#eef2ff",
                  px: 1.5,
                  py: 0.7,
                  borderRadius: "30px",
                  width: "fit-content",
                }}
              >
                <AutoAwesomeIcon sx={{ fontSize: 17 }} />
                <Typography
                  variant="caption"
                  sx={{ fontWeight: 800, letterSpacing: 0.7 }}
                >
                  USER ONBOARDING
                </Typography>
              </Stack>

              <Typography
                variant="h4"
                sx={{
                  fontWeight: 800,
                  color: "#0f172a",
                  fontSize: { xs: "1.6rem", md: "2rem" },
                }}
              >
                Create New User
              </Typography>

              <Typography
                variant="body2"
                color="text.secondary"
                sx={{ mt: 0.8 }}
              >
                Register a new system user and assign the appropriate access role.
              </Typography>
            </Box>

            <Button
              variant="outlined"
              startIcon={<ArrowBackIcon />}
              onClick={() => navigate("/users")}
              sx={{
                textTransform: "none",
                borderRadius: "12px",
                px: 2.5,
                py: 1.1,
                fontWeight: 650,
                borderColor: "#cbd5e1",
                color: "#334155",
                "&:hover": {
                  borderColor: "#6366f1",
                  backgroundColor: "#eef2ff",
                },
              }}
            >
              Back to Users
            </Button>
          </Stack>
        </Paper>

        {/* MAIN FORM */}

        <form onSubmit={handleSubmit}>
          <Grid container spacing={3}>

            {/* LEFT COLUMN */}

            <Grid item xs={12} lg={8}>
              <Stack spacing={3}>

                {formError && (
                  <Alert
                    severity="error"
                    onClose={() => setFormError("")}
                    sx={{ borderRadius: "14px" }}
                  >
                    {formError}
                  </Alert>
                )}

                {/* PERSONAL INFORMATION */}

                <Card
                  elevation={0}
                  sx={{
                    border: "1px solid #e2e8f0",
                    borderRadius: "22px",
                    backgroundColor: "#ffffff",
                    overflow: "hidden",
                  }}
                >
                  <Box sx={{ p: { xs: 2.5, md: 3 } }}>
                    <SectionHeader
                      icon={<PersonIcon />}
                      title="Personal Information"
                      subtitle="Enter the user's basic personal and contact details."
                    />
                  </Box>

                  <Divider sx={{ borderColor: "#f1f5f9" }} />

                  <CardContent sx={{ p: { xs: 2.5, md: 3.5 } }}>
                    <Grid container spacing={2.5}>
                      <Grid item xs={12} md={6}>
                        <TextField
                          label="Employee ID"
                          placeholder="Enter employee ID"
                          required
                          fullWidth
                          value={newUser.empId}
                          onChange={(e) =>
                            handleChange("empId", e.target.value)
                          }
                          sx={inputStyles}
                        />
                      </Grid>

                      <Grid item xs={12} md={6}>
                        <TextField
                          label="Full Name"
                          placeholder="Enter full name"
                          required
                          fullWidth
                          value={newUser.name}
                          onChange={(e) =>
                            handleChange("name", e.target.value)
                          }
                          sx={inputStyles}
                        />
                      </Grid>

                      <Grid item xs={12} md={6}>
                        <TextField
                          label="Email Address"
                          placeholder="Enter email address"
                          type="email"
                          required
                          fullWidth
                          value={newUser.email}
                          onChange={(e) =>
                            handleChange("email", e.target.value)
                          }
                          sx={inputStyles}
                        />
                      </Grid>

                      <Grid item xs={12} md={6}>
                        <TextField
                          label="Date of Birth"
                          type="date"
                          required
                          fullWidth
                          InputLabelProps={{ shrink: true }}
                          value={newUser.dob}
                          onChange={(e) =>
                            handleChange("dob", e.target.value)
                          }
                          sx={inputStyles}
                        />
                      </Grid>
                    </Grid>
                  </CardContent>
                </Card>

                {/* ACCOUNT SECURITY */}

                <Card
                  elevation={0}
                  sx={{
                    border: "1px solid #e2e8f0",
                    borderRadius: "22px",
                    backgroundColor: "#ffffff",
                    overflow: "hidden",
                  }}
                >
                  <Box sx={{ p: { xs: 2.5, md: 3 } }}>
                    <SectionHeader
                      icon={<VpnKeyIcon />}
                      title="Account Security"
                      subtitle="Set the initial login password for this account."
                    />
                  </Box>

                  <Divider sx={{ borderColor: "#f1f5f9" }} />

                  <CardContent sx={{ p: { xs: 2.5, md: 3.5 } }}>
                    <Grid container spacing={2.5}>
                      <Grid item xs={12} md={6}>
                        <TextField
                          label="Password"
                          type="password"
                          required
                          fullWidth
                          value={newUser.password}
                          onChange={(e) =>
                            handleChange("password", e.target.value)
                          }
                          sx={inputStyles}
                        />
                      </Grid>

                      <Grid item xs={12} md={6}>
                        <TextField
                          label="Confirm Password"
                          type="password"
                          required
                          fullWidth
                          value={newUser.confirmPassword}
                          onChange={(e) =>
                            handleChange("confirmPassword", e.target.value)
                          }
                          sx={inputStyles}
                        />
                      </Grid>
                    </Grid>

                    <Typography
                      variant="caption"
                      color="text.secondary"
                      sx={{ display: "block", mt: 2 }}
                    >
                      Password must contain at least 8 characters.
                    </Typography>
                  </CardContent>
                </Card>
              </Stack>
            </Grid>

            {/* RIGHT COLUMN */}

            <Grid item xs={12} lg={4}>
              <Stack spacing={3}>

                {/* ROLE ASSIGNMENT */}

                <Card
                  elevation={0}
                  sx={{
                    border: "1px solid #e2e8f0",
                    borderRadius: "22px",
                    backgroundColor: "#ffffff",
                    overflow: "hidden",
                  }}
                >
                  <Box sx={{ p: 3 }}>
                    <SectionHeader
                      icon={<AdminPanelSettingsIcon />}
                      title="Role Assignment"
                      subtitle="Configure account access."
                    />
                  </Box>

                  <Divider sx={{ borderColor: "#f1f5f9" }} />

                  <CardContent sx={{ p: 3 }}>
                    <TextField
                      select
                      label="User Role"
                      required
                      fullWidth
                      value={newUser.role}
                      onChange={(e) =>
                        handleChange("role", e.target.value)
                      }
                      sx={inputStyles}
                    >
                      {ROLE_OPTIONS.map((role) => (
                        <MenuItem key={role.value} value={role.value}>
                          {role.label}
                        </MenuItem>
                      ))}
                    </TextField>

                    <Box
                      sx={{
                        mt: 2.5,
                        p: 2,
                        borderRadius: "14px",
                        backgroundColor: "#f8fafc",
                        border: "1px solid #e2e8f0",
                      }}
                    >
                      <Typography
                        variant="caption"
                        sx={{ fontWeight: 700, color: "#64748b" }}
                      >
                        SELECTED ROLE
                      </Typography>

                      <Typography
                        variant="body1"
                        sx={{
                          mt: 0.7,
                          fontWeight: 750,
                          color: "#3730a3",
                        }}
                      >
                        {
                          ROLE_OPTIONS.find(
                            (role) => role.value === newUser.role
                          )?.label
                        }
                      </Typography>
                    </Box>
                  </CardContent>
                </Card>

                {/* ACCOUNT OVERVIEW */}

                <Card
                  elevation={0}
                  sx={{
                    border: "1px solid #e2e8f0",
                    borderRadius: "22px",
                    backgroundColor: "#ffffff",
                  }}
                >
                  <CardContent sx={{ p: 3 }}>
                    <Stack
                      direction="row"
                      spacing={1.5}
                      alignItems="center"
                    >
                      <Box
                        sx={{
                          width: 40,
                          height: 40,
                          borderRadius: "12px",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          color: "#4f46e5",
                          backgroundColor: "#eef2ff",
                        }}
                      >
                        <PersonAddAlt1Icon />
                      </Box>

                      <Typography
                        variant="subtitle1"
                        sx={{ fontWeight: 750, color: "#1e293b" }}
                      >
                        Account Overview
                      </Typography>
                    </Stack>

                    <Divider sx={{ my: 2 }} />

                    <Stack spacing={1.8}>
                      <Box>
                        <Typography variant="caption" color="text.secondary">
                          Employee ID
                        </Typography>
                        <Typography variant="body2" fontWeight={650}>
                          {newUser.empId || "Not entered"}
                        </Typography>
                      </Box>

                      <Box>
                        <Typography variant="caption" color="text.secondary">
                          Full Name
                        </Typography>
                        <Typography variant="body2" fontWeight={650}>
                          {newUser.name || "Not entered"}
                        </Typography>
                      </Box>

                      <Box>
                        <Typography variant="caption" color="text.secondary">
                          Email Address
                        </Typography>
                        <Typography
                          variant="body2"
                          fontWeight={650}
                          sx={{ overflowWrap: "anywhere" }}
                        >
                          {newUser.email || "Not entered"}
                        </Typography>
                      </Box>

                      <Box>
                        <Typography variant="caption" color="text.secondary">
                          Assigned Role
                        </Typography>
                        <Typography variant="body2" fontWeight={650}>
                          {
                            ROLE_OPTIONS.find(
                              (role) => role.value === newUser.role
                            )?.label
                          }
                        </Typography>
                      </Box>
                    </Stack>
                  </CardContent>
                </Card>
              </Stack>
            </Grid>
          </Grid>

          {/* FORM ACTIONS */}

          <Paper
            elevation={0}
            sx={{
              mt: 3,
              p: { xs: 2.5, md: 3 },
              border: "1px solid #e2e8f0",
              borderRadius: "22px",
              backgroundColor: "rgba(255,255,255,0.9)",
            }}
          >
            <Stack
              direction={{ xs: "column-reverse", sm: "row" }}
              justifyContent="space-between"
              alignItems={{ xs: "stretch", sm: "center" }}
              spacing={2}
            >
              <Button
                variant="outlined"
                color="inherit"
                onClick={() => navigate("/users")}
                disabled={createUserMutation.isPending}
                sx={{
                  textTransform: "none",
                  borderRadius: "12px",
                  px: 3,
                  py: 1.2,
                }}
              >
                Cancel
              </Button>

              <Stack
                direction={{ xs: "column", sm: "row" }}
                spacing={1.5}
              >
                <Button
                  variant="outlined"
                  onClick={handleClear}
                  disabled={createUserMutation.isPending}
                  sx={{
                    textTransform: "none",
                    borderRadius: "12px",
                    px: 3,
                    py: 1.2,
                    borderColor: "#cbd5e1",
                    color: "#475569",
                  }}
                >
                  Clear Form
                </Button>

                <Button
                  type="submit"
                  variant="contained"
                  disabled={createUserMutation.isPending}
                  startIcon={<PersonAddAlt1Icon />}
                  sx={{
                    background:
                      "linear-gradient(90deg, #0f172a, #312e81, #0f172a)",
                    textTransform: "none",
                    borderRadius: "12px",
                    px: 4,
                    py: 1.2,
                    fontWeight: 700,
                    boxShadow: "0 5px 14px rgba(49,46,129,0.18)",
                    "&:hover": {
                      background:
                        "linear-gradient(90deg, #1e293b, #4338ca, #1e293b)",
                    },
                  }}
                >
                  {createUserMutation.isPending
                    ? "Creating User..."
                    : "Create User"}
                </Button>
              </Stack>
            </Stack>
          </Paper>
        </form>
      </Box>
    </Box>
  );
}
