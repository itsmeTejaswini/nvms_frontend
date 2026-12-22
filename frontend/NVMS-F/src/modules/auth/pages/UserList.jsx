
import { useMemo, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

import { UserService } from "../../auth/api/UserApi";

import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  FormControl,
  Grid,
  IconButton,
  InputAdornment,
  MenuItem,
  Paper,
  Select,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from "@mui/material";

import SearchIcon from "@mui/icons-material/Search";
import AddIcon from "@mui/icons-material/Add";
import DeleteIcon from "@mui/icons-material/Delete";
import KeyIcon from "@mui/icons-material/VpnKey";
import RefreshIcon from "@mui/icons-material/Refresh";
import PeopleIcon from "@mui/icons-material/People";
import AdminPanelSettingsIcon from "@mui/icons-material/AdminPanelSettings";
import ManageAccountsIcon from "@mui/icons-material/ManageAccounts";
import LockIcon from "@mui/icons-material/Lock";

const brandColors = {
  primary: "#4f46e5",
  primaryDark: "#3730a3",
  textHeading: "#1e293b",
  textPrimary: "#334155",
};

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

const getRoleLabel = (role) => {
  const option = ROLE_OPTIONS.find((item) => item.value === role);
  return option?.label || role || "-";
};

const getRoleStyle = (role) => {
  switch (role) {
    case "SUPERADMIN":
      return { background: "#e0e7ff", color: "#3730a3" };
    case "ADMIN":
      return { background: "#ede9fe", color: "#6d28d9" };
    case "PROJECT_MANAGER":
      return { background: "#dbeafe", color: "#1d4ed8" };
    case "USER":
      return { background: "#dcfce7", color: "#15803d" };
    default:
      return { background: "#f1f5f9", color: "#475569" };
  }
};

const SummaryCard = ({ title, count, color, icon }) => (
  <Card
    elevation={0}
    sx={{
      height: "100%",
      border: "1px solid #e2e8f0",
      borderRadius: 3,
      background: "rgba(255,255,255,0.9)",
      transition: "all 0.2s ease",
      "&:hover": {
        transform: "translateY(-3px)",
        boxShadow: "0 8px 20px rgba(79,70,229,0.08)",
      },
    }}
  >
    <CardContent>
      <Stack
        direction="row"
        justifyContent="space-between"
        alignItems="center"
      >
        <Typography variant="body2" color="text.secondary">
          {title}
        </Typography>

        <Box
          sx={{
            width: 38,
            height: 38,
            borderRadius: 2,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: `${color}15`,
            color,
          }}
        >
          {icon}
        </Box>
      </Stack>

      <Typography
        variant="h4"
        sx={{ fontWeight: 700, color, mt: 1.5 }}
      >
        {count}
      </Typography>
    </CardContent>
  </Card>
);

export default function UserList() {
  const queryClient = useQueryClient();

  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState("ALL");

  const [openCreateModal, setOpenCreateModal] = useState(false);
  const [openPasswordModal, setOpenPasswordModal] = useState(false);
  const [openDeleteModal, setOpenDeleteModal] = useState(false);

  const [newUser, setNewUser] = useState(INITIAL_USER);
  const [selectedUser, setSelectedUser] = useState(null);
  const [newAdminPassword, setNewAdminPassword] = useState("");

  const [formError, setFormError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [deleteError, setDeleteError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  // --------------------------------------------------
  // FETCH USERS
  // --------------------------------------------------

  const {
    data: users = [],
    isLoading,
    isError,
    error,
    refetch,
    isFetching,
  } = useQuery({
    queryKey: ["users"],
    queryFn: async () => {
      const response = await UserService.getAllUsers();

      console.log("Users API response:", response);

      // Supports both direct arrays and Spring Boot response envelopes.
      if (Array.isArray(response)) {
        return response;
      }

      if (Array.isArray(response?.data)) {
        return response.data;
      }

      if (Array.isArray(response?.data?.data)) {
        return response.data.data;
      }

      return [];
    },
  });

  // --------------------------------------------------
  // SUMMARY COUNTS
  // --------------------------------------------------

  const summary = useMemo(() => {
    return {
      total: users.length,
      superadmin: users.filter(
        (user) => user.role === "SUPERADMIN"
      ).length,
      admin: users.filter(
        (user) => user.role === "ADMIN"
      ).length,
      projectManager: users.filter(
        (user) => user.role === "PROJECT_MANAGER"
      ).length,
      vendor: users.filter(
        (user) => user.role === "USER"
      ).length,
    };
  }, [users]);

  // --------------------------------------------------
  // SEARCH AND ROLE FILTER
  // --------------------------------------------------

  const filteredUsers = useMemo(() => {
    const search = searchQuery.trim().toLowerCase();

    return users.filter((user) => {
      const matchesSearch =
        !search ||
        user.empId?.toLowerCase().includes(search) ||
        user.name?.toLowerCase().includes(search) ||
        user.email?.toLowerCase().includes(search) ||
        user.mobile?.toLowerCase().includes(search);

      const matchesRole =
        roleFilter === "ALL" || user.role === roleFilter;

      return matchesSearch && matchesRole;
    });
  }, [users, searchQuery, roleFilter]);

  // --------------------------------------------------
  // CREATE USER MUTATION
  // --------------------------------------------------

  const createUserMutation = useMutation({
    mutationFn: async (userData) => {
      const payload = { ...userData };
      delete payload.confirmPassword;

      return UserService.createUser(payload);
    },

    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users"] });

      setOpenCreateModal(false);
      setNewUser(INITIAL_USER);
      setFormError("");
      setSuccessMessage("User account created successfully.");
    },

    onError: (err) => {
      setFormError(err?.message || "Failed to create user.");
    },
  });

  // --------------------------------------------------
  // RESET PASSWORD MUTATION
  // --------------------------------------------------

  const resetPasswordMutation = useMutation({
    mutationFn: async ({ publicId, newPassword }) => {
      return UserService.adminResetPassword(publicId, newPassword);
    },

    onSuccess: () => {
      setOpenPasswordModal(false);
      setNewAdminPassword("");
      setSelectedUser(null);
      setPasswordError("");
      setSuccessMessage("Password changed successfully.");
    },

    onError: (err) => {
      setPasswordError(err?.message || "Failed to reset password.");
    },
  });

  // --------------------------------------------------
  // DELETE USER MUTATION
  // --------------------------------------------------

  const deleteUserMutation = useMutation({
    mutationFn: async (publicId) => {
      return UserService.deleteUser(publicId);
    },

    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users"] });

      setOpenDeleteModal(false);
      setSelectedUser(null);
      setDeleteError("");
      setSuccessMessage("User deleted successfully.");
    },

    onError: (err) => {
      setDeleteError(err?.message || "Failed to delete user.");
    },
  });

  // --------------------------------------------------
  // HANDLERS
  // --------------------------------------------------

  const handleCreateSubmit = (e) => {
    e.preventDefault();
    setFormError("");
    setSuccessMessage("");

    if (newUser.password !== newUser.confirmPassword) {
      setFormError("Passwords do not match.");
      return;
    }

    createUserMutation.mutate(newUser);
  };

  const handlePasswordReset = (e) => {
    e.preventDefault();
    setPasswordError("");

    if (!selectedUser?.publicId) {
      setPasswordError("User information is missing.");
      return;
    }

    if (!newAdminPassword.trim()) {
      setPasswordError("Please enter a new password.");
      return;
    }

    resetPasswordMutation.mutate({
      publicId: selectedUser.publicId,
      newPassword: newAdminPassword,
    });
  };

  const handleDelete = () => {
    if (!selectedUser?.publicId) {
      setDeleteError("User information is missing.");
      return;
    }

    deleteUserMutation.mutate(selectedUser.publicId);
  };

  const closeCreateModal = () => {
    setOpenCreateModal(false);
    setNewUser(INITIAL_USER);
    setFormError("");
  };

  const openResetPassword = (user) => {
    setSelectedUser(user);
    setNewAdminPassword("");
    setPasswordError("");
    setOpenPasswordModal(true);
  };

  const openDeleteConfirmation = (user) => {
    setSelectedUser(user);
    setDeleteError("");
    setOpenDeleteModal(true);
  };

  // --------------------------------------------------
  // UI
  // --------------------------------------------------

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

        {/* HEADER */}

        <Paper
          elevation={0}
          sx={{
            p: { xs: 2.5, md: 3 },
            mb: 3,
            border: "1px solid #e2e8f0",
            borderRadius: 4,
            background: "rgba(255,255,255,0.85)",
            backdropFilter: "blur(16px)",
          }}
        >
          <Stack
            direction={{ xs: "column", md: "row" }}
            justifyContent="space-between"
            alignItems={{ xs: "flex-start", md: "center" }}
            spacing={2}
          >
            <Box>
              <Chip
                icon={<PeopleIcon />}
                label="User Administration"
                size="small"
                sx={{
                  mb: 1.5,
                  backgroundColor: "#eef2ff",
                  color: brandColors.primary,
                  fontWeight: 600,
                }}
              />

              <Typography
                variant="h4"
                component="h1"
                sx={{
                  fontWeight: 800,
                  color: brandColors.textHeading,
                  fontSize: { xs: "1.6rem", md: "2rem" },
                }}
              >
                User Management
              </Typography>

              <Typography
                variant="body2"
                color="text.secondary"
                sx={{ mt: 0.5 }}
              >
                Manage user accounts, roles and access credentials.
              </Typography>
            </Box>

            <Stack
              direction={{ xs: "column", sm: "row" }}
              spacing={1.5}
              sx={{ width: { xs: "100%", md: "auto" } }}
            >
              <Button
                variant="outlined"
                startIcon={<RefreshIcon />}
                onClick={() => refetch()}
                disabled={isFetching}
                sx={{
                  textTransform: "none",
                  borderRadius: 2,
                  px: 2.5,
                }}
              >
                Refresh
              </Button>

              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={() => setOpenCreateModal(true)}
                sx={{
                  background:
                    "linear-gradient(90deg, #3730a3, #6366f1)",
                  textTransform: "none",
                  borderRadius: 2,
                  px: 3,
                  boxShadow: "0 4px 12px rgba(79,70,229,0.2)",
                  "&:hover": {
                    background:
                      "linear-gradient(90deg, #312e81, #4f46e5)",
                  },
                }}
              >
                Create New User
              </Button>
            </Stack>
          </Stack>
        </Paper>

        {/* SUCCESS MESSAGE */}

        {successMessage && (
          <Alert
            severity="success"
            sx={{ mb: 3, borderRadius: 2 }}
            onClose={() => setSuccessMessage("")}
          >
            {successMessage}
          </Alert>
        )}

        {/* SUMMARY CARDS */}

        <Grid container spacing={2} sx={{ mb: 3 }}>
          <Grid item xs={12} sm={6} md={2.4}>
            <SummaryCard
              title="Total Users"
              count={summary.total}
              color="#334155"
              icon={<PeopleIcon />}
            />
          </Grid>

          <Grid item xs={12} sm={6} md={2.4}>
            <SummaryCard
              title="Super Admins"
              count={summary.superadmin}
              color="#4f46e5"
              icon={<AdminPanelSettingsIcon />}
            />
          </Grid>

          <Grid item xs={12} sm={6} md={2.4}>
            <SummaryCard
              title="Admins"
              count={summary.admin}
              color="#7c3aed"
              icon={<ManageAccountsIcon />}
            />
          </Grid>

          <Grid item xs={12} sm={6} md={2.4}>
            <SummaryCard
              title="Project Managers"
              count={summary.projectManager}
              color="#2563eb"
              icon={<PeopleIcon />}
            />
          </Grid>

          <Grid item xs={12} sm={6} md={2.4}>
            <SummaryCard
              title="Vendors"
              count={summary.vendor}
              color="#15803d"
              icon={<LockIcon />}
            />
          </Grid>
        </Grid>

        {/* ERROR MESSAGE */}

        {isError && (
          <Alert
            severity="error"
            sx={{ mb: 3, borderRadius: 2 }}
            action={
              <Button
                color="inherit"
                size="small"
                onClick={() => refetch()}
              >
                Retry
              </Button>
            }
          >
            {error?.message || "Unable to load user records."}
          </Alert>
        )}

        {/* SEARCH AND FILTER */}

        <Paper
          elevation={0}
          sx={{
            p: 2,
            mb: 3,
            display: "flex",
            flexDirection: { xs: "column", md: "row" },
            gap: 2,
            border: "1px solid #e2e8f0",
            borderRadius: 3,
            backgroundColor: "rgba(255,255,255,0.9)",
          }}
        >
          <TextField
            fullWidth
            size="small"
            placeholder="Search by employee ID, name, email or mobile..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon color="action" />
                </InputAdornment>
              ),
            }}
          />

          <FormControl
            size="small"
            sx={{ minWidth: { xs: "100%", md: 200 } }}
          >
            <Select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
            >
              <MenuItem value="ALL">All Roles</MenuItem>
              {ROLE_OPTIONS.map((role) => (
                <MenuItem key={role.value} value={role.value}>
                  {role.label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Paper>

        {/* USER TABLE */}

        <TableContainer
          component={Paper}
          elevation={0}
          sx={{
            border: "1px solid #e2e8f0",
            borderRadius: 3,
            overflowX: "auto",
            backgroundColor: "#ffffff",
          }}
        >
          <Table sx={{ minWidth: 850 }}>
            <TableHead sx={{ backgroundColor: "#f8fafc" }}>
              <TableRow>
                {[
                  "Employee ID",
                  "Name & Email",
                  "Mobile",
                  "Role",
                  "Account Status",
                  "Actions",
                ].map((heading) => (
                  <TableCell
                    key={heading}
                    align={heading === "Actions" ? "right" : "left"}
                    sx={{
                      fontWeight: 700,
                      color: "#64748b",
                      whiteSpace: "nowrap",
                      py: 2,
                    }}
                  >
                    {heading}
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>

            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={6} align="center" sx={{ py: 6 }}>
                    <CircularProgress size={30} />
                    <Typography
                      variant="body2"
                      color="text.secondary"
                      sx={{ mt: 1 }}
                    >
                      Loading user records...
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : filteredUsers.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} align="center" sx={{ py: 6 }}>
                    <PeopleIcon
                      sx={{ fontSize: 38, color: "#cbd5e1", mb: 1 }}
                    />
                    <Typography color="text.secondary">
                      {isError
                        ? "User records could not be loaded."
                        : "No user records found."}
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                filteredUsers.map((user) => {
                  const roleStyle = getRoleStyle(user.role);
                  const isLocked = user.locked === true;

                  return (
                    <TableRow
                      key={user.publicId}
                      hover
                      sx={{
                        "&:hover": {
                          backgroundColor: "#f8faff",
                        },
                      }}
                    >
                      <TableCell sx={{ whiteSpace: "nowrap" }}>
                        <Typography
                          variant="body2"
                          fontWeight={700}
                          color={brandColors.textHeading}
                        >
                          {user.empId || "-"}
                        </Typography>
                      </TableCell>

                      <TableCell>
                        <Typography
                          variant="body2"
                          fontWeight={600}
                          color={brandColors.textHeading}
                        >
                          {user.name || "-"}
                        </Typography>

                        <Typography
                          variant="caption"
                          color="text.secondary"
                        >
                          {user.email || "-"}
                        </Typography>
                      </TableCell>

                      <TableCell sx={{ whiteSpace: "nowrap" }}>
                        {user.mobile || "-"}
                      </TableCell>

                      <TableCell>
                        <Chip
                          label={getRoleLabel(user.role)}
                          size="small"
                          sx={{
                            fontWeight: 600,
                            backgroundColor: roleStyle.background,
                            color: roleStyle.color,
                          }}
                        />
                      </TableCell>

                      <TableCell>
                        <Chip
                          label={isLocked ? "Locked" : "Active"}
                          size="small"
                          sx={{
                            fontWeight: 600,
                            backgroundColor: isLocked
                              ? "#fee2e2"
                              : "#dcfce7",
                            color: isLocked ? "#b91c1c" : "#15803d",
                          }}
                        />
                      </TableCell>

                      <TableCell align="right">
                        <Stack
                          direction="row"
                          spacing={1}
                          justifyContent="flex-end"
                        >
                          <IconButton
                            size="small"
                            title="Reset Password"
                            onClick={() => openResetPassword(user)}
                            sx={{
                              color: brandColors.primary,
                              backgroundColor: "#eef2ff",
                              "&:hover": {
                                backgroundColor: "#e0e7ff",
                              },
                            }}
                          >
                            <KeyIcon fontSize="small" />
                          </IconButton>

                          <IconButton
                            size="small"
                            title="Delete User"
                            onClick={() =>
                              openDeleteConfirmation(user)
                            }
                            sx={{
                              color: "#e11d48",
                              backgroundColor: "#fff1f2",
                              "&:hover": {
                                backgroundColor: "#ffe4e6",
                              },
                            }}
                          >
                            <DeleteIcon fontSize="small" />
                          </IconButton>
                        </Stack>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </TableContainer>

        <Typography
          variant="body2"
          color="text.secondary"
          sx={{ mt: 2, textAlign: "right" }}
        >
          Showing {filteredUsers.length} of {users.length} users
        </Typography>

        {/* CREATE USER DIALOG */}

        <Dialog
          open={openCreateModal}
          onClose={closeCreateModal}
          fullWidth
          maxWidth="sm"
        >
          <DialogTitle
            sx={{
              fontWeight: 700,
              color: brandColors.textHeading,
            }}
          >
            Create New User Account
            <Typography variant="body2" color="text.secondary">
              Enter the details to create a new account.
            </Typography>
          </DialogTitle>

          <Divider />

          <form onSubmit={handleCreateSubmit}>
            <DialogContent>
              <Stack spacing={2.2} sx={{ pt: 1 }}>
                {formError && (
                  <Alert severity="error">{formError}</Alert>
                )}

                <TextField
                  label="Employee ID"
                  required
                  fullWidth
                  value={newUser.empId}
                  onChange={(e) =>
                    setNewUser({
                      ...newUser,
                      empId: e.target.value,
                    })
                  }
                />

                <TextField
                  label="Full Name"
                  required
                  fullWidth
                  value={newUser.name}
                  onChange={(e) =>
                    setNewUser({
                      ...newUser,
                      name: e.target.value,
                    })
                  }
                />

                <TextField
                  label="Email Address"
                  type="email"
                  required
                  fullWidth
                  value={newUser.email}
                  onChange={(e) =>
                    setNewUser({
                      ...newUser,
                      email: e.target.value,
                    })
                  }
                />

                <TextField
                  label="Date of Birth"
                  type="date"
                  required
                  fullWidth
                  InputLabelProps={{ shrink: true }}
                  value={newUser.dob}
                  onChange={(e) =>
                    setNewUser({
                      ...newUser,
                      dob: e.target.value,
                    })
                  }
                />

                <TextField
                  label="Password"
                  type="password"
                  required
                  fullWidth
                  value={newUser.password}
                  onChange={(e) =>
                    setNewUser({
                      ...newUser,
                      password: e.target.value,
                    })
                  }
                />

                <TextField
                  label="Confirm Password"
                  type="password"
                  required
                  fullWidth
                  value={newUser.confirmPassword}
                  onChange={(e) =>
                    setNewUser({
                      ...newUser,
                      confirmPassword: e.target.value,
                    })
                  }
                />

                <TextField
                  select
                  label="Role"
                  required
                  fullWidth
                  value={newUser.role}
                  onChange={(e) =>
                    setNewUser({
                      ...newUser,
                      role: e.target.value,
                    })
                  }
                >
                  {ROLE_OPTIONS.map((role) => (
                    <MenuItem key={role.value} value={role.value}>
                      {role.label}
                    </MenuItem>
                  ))}
                </TextField>
              </Stack>
            </DialogContent>

            <DialogActions sx={{ p: 2.5 }}>
              <Button
                onClick={closeCreateModal}
                color="inherit"
                disabled={createUserMutation.isPending}
              >
                Cancel
              </Button>

              <Button
                type="submit"
                variant="contained"
                disabled={createUserMutation.isPending}
                sx={{
                  backgroundColor: brandColors.primary,
                  textTransform: "none",
                  px: 3,
                  borderRadius: 2,
                }}
              >
                {createUserMutation.isPending
                  ? "Creating..."
                  : "Create User"}
              </Button>
            </DialogActions>
          </form>
        </Dialog>

        {/* RESET PASSWORD DIALOG */}

        <Dialog
          open={openPasswordModal}
          onClose={() => {
            setOpenPasswordModal(false);
            setPasswordError("");
          }}
          fullWidth
          maxWidth="xs"
        >
          <DialogTitle sx={{ fontWeight: 700 }}>
            Reset Password
            <Typography variant="body2" color="text.secondary">
              {selectedUser?.name || "Selected User"}
            </Typography>
          </DialogTitle>

          <Divider />

          <form onSubmit={handlePasswordReset}>
            <DialogContent>
              <Stack spacing={2} sx={{ pt: 1 }}>
                {passwordError && (
                  <Alert severity="error">{passwordError}</Alert>
                )}

                <TextField
                  label="New Password"
                  type="password"
                  required
                  fullWidth
                  value={newAdminPassword}
                  onChange={(e) =>
                    setNewAdminPassword(e.target.value)
                  }
                />
              </Stack>
            </DialogContent>

            <DialogActions sx={{ p: 2.5 }}>
              <Button
                color="inherit"
                onClick={() => setOpenPasswordModal(false)}
              >
                Cancel
              </Button>

              <Button
                type="submit"
                variant="contained"
                disabled={resetPasswordMutation.isPending}
                sx={{
                  backgroundColor: brandColors.primary,
                  textTransform: "none",
                  borderRadius: 2,
                }}
              >
                {resetPasswordMutation.isPending
                  ? "Updating..."
                  : "Update Password"}
              </Button>
            </DialogActions>
          </form>
        </Dialog>

        {/* DELETE CONFIRMATION DIALOG */}

        <Dialog
          open={openDeleteModal}
          onClose={() => setOpenDeleteModal(false)}
          fullWidth
          maxWidth="xs"
        >
          <DialogTitle sx={{ fontWeight: 700 }}>
            Delete User
          </DialogTitle>

          <DialogContent>
            {deleteError && (
              <Alert severity="error" sx={{ mb: 2 }}>
                {deleteError}
              </Alert>
            )}

            <Typography variant="body2" color="text.secondary">
              Are you sure you want to delete
              {" "}
              <strong>{selectedUser?.name}</strong>?
              This action cannot be undone from this screen.
            </Typography>
          </DialogContent>

          <DialogActions sx={{ p: 2.5 }}>
            <Button
              color="inherit"
              onClick={() => setOpenDeleteModal(false)}
            >
              Cancel
            </Button>

            <Button
              variant="contained"
              color="error"
              onClick={handleDelete}
              disabled={deleteUserMutation.isPending}
              sx={{ textTransform: "none", borderRadius: 2 }}
            >
              {deleteUserMutation.isPending
                ? "Deleting..."
                : "Delete User"}
            </Button>
          </DialogActions>
        </Dialog>

      </Box>
    </Box>
  );
}
