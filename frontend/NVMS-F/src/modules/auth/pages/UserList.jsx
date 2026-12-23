
import React, { useMemo, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  MenuItem,
  Paper,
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

import { UserService } from "../api/UserApi";

const roles = [
  "SUPERADMIN",
  "ADMIN",
  "PROJECT_MANAGER",
  "USER",
];

const getRoleColor = (role) => {
  switch (role) {
    case "SUPERADMIN":
      return "error";
    case "ADMIN":
      return "secondary";
    case "PROJECT_MANAGER":
      return "primary";
    default:
      return "default";
  }
};

const UserList = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();

  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("ALL");

  const [selectedUser, setSelectedUser] = useState(null);
  const [resetPassword, setResetPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [resetDialogOpen, setResetDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

  const [successMessage, setSuccessMessage] = useState(
    location.state?.successMessage || ""
  );
  const [errorMessage, setErrorMessage] = useState("");

  // Fetch users
  const {
    data: users = [],
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery({
    queryKey: ["users"],
    queryFn: async () => {
      const response = await UserService.getAllUsers();

      // Supports both direct arrays and API response envelopes.
      if (Array.isArray(response)) return response;
      if (Array.isArray(response?.data)) return response.data;
      if (Array.isArray(response?.data?.data)) return response.data.data;

      return [];
    },
  });

  // Delete user
  const deleteMutation = useMutation({
    mutationFn: (publicId) => UserService.deleteUser(publicId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["users"] });
      setDeleteDialogOpen(false);
      setSelectedUser(null);
      setSuccessMessage("User deleted successfully.");
      setErrorMessage("");
    },
    onError: (err) => {
      setErrorMessage(
        err?.response?.data?.message || "Unable to delete user."
      );
    },
  });

  // Reset password
  const resetMutation = useMutation({
    mutationFn: ({ publicId, password }) =>
      UserService.adminResetPassword(publicId, password),
    onSuccess: () => {
      setResetDialogOpen(false);
      setSelectedUser(null);
      setResetPassword("");
      setConfirmPassword("");
      setSuccessMessage("Password reset successfully.");
      setErrorMessage("");
    },
    onError: (err) => {
      setErrorMessage(
        err?.response?.data?.message || "Unable to reset password."
      );
    },
  });

  // Search and filter
  const filteredUsers = useMemo(() => {
    return users.filter((user) => {
      const searchText = search.toLowerCase();

      const matchesSearch =
        (user.empId || "").toLowerCase().includes(searchText) ||
        (user.name || "").toLowerCase().includes(searchText) ||
        (user.email || "").toLowerCase().includes(searchText) ||
        (user.mobile || "").toLowerCase().includes(searchText);

      const matchesRole =
        roleFilter === "ALL" || user.role === roleFilter;

      return matchesSearch && matchesRole;
    });
  }, [users, search, roleFilter]);

  const totalUsers = users.length;
  const superAdmins = users.filter(
    (user) => user.role === "SUPERADMIN"
  ).length;
  const admins = users.filter(
    (user) => user.role === "ADMIN"
  ).length;
  const projectManagers = users.filter(
    (user) => user.role === "PROJECT_MANAGER"
  ).length;

  const openResetDialog = (user) => {
    setSelectedUser(user);
    setResetPassword("");
    setConfirmPassword("");
    setErrorMessage("");
    setResetDialogOpen(true);
  };

  const handleResetPassword = () => {
    if (!resetPassword || !confirmPassword) {
      setErrorMessage("Please enter and confirm the new password.");
      return;
    }

    if (resetPassword !== confirmPassword) {
      setErrorMessage("Passwords do not match.");
      return;
    }

    if (resetPassword.length < 8) {
      setErrorMessage("Password must contain at least 8 characters.");
      return;
    }

    resetMutation.mutate({
      publicId: selectedUser.publicId,
      password: resetPassword,
    });
  };

  const openDeleteDialog = (user) => {
    setSelectedUser(user);
    setErrorMessage("");
    setDeleteDialogOpen(true);
  };

  const handleDelete = () => {
    if (!selectedUser?.publicId) return;
    deleteMutation.mutate(selectedUser.publicId);
  };

  const closeResetDialog = () => {
    setResetDialogOpen(false);
    setSelectedUser(null);
    setResetPassword("");
    setConfirmPassword("");
    setErrorMessage("");
  };

  const closeDeleteDialog = () => {
    setDeleteDialogOpen(false);
    setSelectedUser(null);
    setErrorMessage("");
  };

  return (
    <Box className="min-h-screen bg-gradient-to-br from-slate-50 via-indigo-50/30 to-violet-50/30 p-4 md:p-6">
      <Box className="mx-auto max-w-[95%] xl:max-w-[1600px]">

        {/* Header */}
        <Paper
          elevation={0}
          className="mb-6 rounded-3xl border border-slate-200/75 bg-white/80 p-6 shadow-sm backdrop-blur-xl"
        >
          <Box className="flex flex-col justify-between gap-5 md:flex-row md:items-center">
            <Box>
              <Box className="mb-3 inline-flex items-center gap-2 rounded-full bg-indigo-50 px-3 py-1.5">
                <Typography
                  variant="caption"
                  className="font-bold tracking-wide text-indigo-700"
                >
                  USER MANAGEMENT
                </Typography>
              </Box>

              <Typography
                variant="h4"
                className="font-bold tracking-tight text-slate-900"
              >
                User Directory
              </Typography>

              <Typography
                variant="body2"
                className="mt-2 text-slate-500"
              >
                Manage system users, roles and account access.
              </Typography>
            </Box>

            <Stack direction="row" spacing={1.5}>
              <Button
                variant="outlined"
                onClick={() => refetch()}
                disabled={isLoading}
                sx={{
                  borderRadius: "12px",
                  textTransform: "none",
                  fontWeight: 600,
                  borderColor: "#cbd5e1",
                  color: "#334155",
                }}
              >
                Refresh
              </Button>

              <Button
                variant="contained"
                onClick={() => navigate("/users/create")}
                sx={{
                  borderRadius: "12px",
                  textTransform: "none",
                  fontWeight: 600,
                  px: 3,
                  background:
                    "linear-gradient(135deg, #0f172a, #312e81)",
                  "&:hover": {
                    background:
                      "linear-gradient(135deg, #1e293b, #4338ca)",
                  },
                }}
              >
                + Create User
              </Button>
            </Stack>
          </Box>
        </Paper>

        {/* Notifications */}
        {successMessage && (
          <Alert
            severity="success"
            className="mb-5 rounded-xl"
            onClose={() => setSuccessMessage("")}
          >
            {successMessage}
          </Alert>
        )}

        {errorMessage && !resetDialogOpen && !deleteDialogOpen && (
          <Alert
            severity="error"
            className="mb-5 rounded-xl"
            onClose={() => setErrorMessage("")}
          >
            {errorMessage}
          </Alert>
        )}

        {/* Summary Cards */}
        <Box className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              label: "Total Users",
              value: totalUsers,
              description: "All registered accounts",
            },
            {
              label: "Super Admins",
              value: superAdmins,
              description: "System administrators",
            },
            {
              label: "Admins",
              value: admins,
              description: "Administrative users",
            },
            {
              label: "Project Managers",
              value: projectManagers,
              description: "Project management users",
            },
          ].map((item) => (
            <Paper
              key={item.label}
              elevation={0}
              className="rounded-2xl border border-slate-200/75 bg-white p-5 shadow-sm"
            >
              <Typography
                variant="body2"
                className="font-medium text-slate-500"
              >
                {item.label}
              </Typography>

              <Typography
                variant="h4"
                className="mt-2 font-bold text-slate-900"
              >
                {item.value}
              </Typography>

              <Typography
                variant="caption"
                className="mt-1 block text-slate-400"
              >
                {item.description}
              </Typography>
            </Paper>
          ))}
        </Box>

        {/* User Table */}
        <Paper
          elevation={0}
          className="overflow-hidden rounded-3xl border border-slate-200/75 bg-white shadow-sm"
        >
          <Box className="border-b border-slate-100 p-5 md:p-6">
            <Typography
              variant="h6"
              className="font-bold text-slate-900"
            >
              All Users
            </Typography>

            <Typography
              variant="body2"
              className="mt-1 text-slate-500"
            >
              View and manage registered system accounts.
            </Typography>

            <Box className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-3">
              <TextField
                fullWidth
                size="small"
                placeholder="Search by ID, name, email or mobile"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />

              <TextField
                select
                size="small"
                label="Filter by role"
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
              >
                <MenuItem value="ALL">All Roles</MenuItem>
                {roles.map((role) => (
                  <MenuItem key={role} value={role}>
                    {role.replaceAll("_", " ")}
                  </MenuItem>
                ))}
              </TextField>

              <Box className="flex items-center justify-start md:justify-end">
                <Typography
                  variant="body2"
                  className="font-medium text-slate-500"
                >
                  Showing {filteredUsers.length} of {totalUsers} users
                </Typography>
              </Box>
            </Box>
          </Box>

          {isLoading ? (
            <Box className="flex min-h-64 items-center justify-center">
              <CircularProgress />
            </Box>
          ) : isError ? (
            <Box className="p-8">
              <Alert severity="error">
                {error?.message || "Unable to load users."}
              </Alert>
            </Box>
          ) : (
            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow className="bg-slate-50">
                    <TableCell className="font-bold text-slate-600">
                      Employee ID
                    </TableCell>
                    <TableCell className="font-bold text-slate-600">
                      User Details
                    </TableCell>
                    <TableCell className="font-bold text-slate-600">
                      Mobile
                    </TableCell>
                    <TableCell className="font-bold text-slate-600">
                      Role
                    </TableCell>
                    <TableCell className="font-bold text-slate-600">
                      Account Status
                    </TableCell>
                    <TableCell align="right" className="font-bold text-slate-600">
                      Actions
                    </TableCell>
                  </TableRow>
                </TableHead>

                <TableBody>
                  {filteredUsers.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} align="center">
                        <Box className="py-10">
                          <Typography className="font-semibold text-slate-600">
                            No users found
                          </Typography>
                          <Typography
                            variant="body2"
                            className="mt-1 text-slate-400"
                          >
                            Try changing your search or role filter.
                          </Typography>
                        </Box>
                      </TableCell>
                    </TableRow>
                  ) : (
                    filteredUsers.map((user) => (
                      <TableRow
                        key={user.publicId}
                        hover
                        className="transition-colors"
                      >
                        <TableCell>
                          <Typography className="font-semibold text-slate-800">
                            {user.empId || "-"}
                          </Typography>
                        </TableCell>

                        <TableCell>
                          <Typography className="font-semibold text-slate-800">
                            {user.name || "-"}
                          </Typography>
                          <Typography
                            variant="body2"
                            className="text-slate-500"
                          >
                            {user.email || "-"}
                          </Typography>
                        </TableCell>

                        <TableCell>
                          <Typography className="text-slate-600">
                            {user.mobile || "-"}
                          </Typography>
                        </TableCell>

                        <TableCell>
                          <Chip
                            size="small"
                            label={(user.role || "USER").replaceAll("_", " ")}
                            color={getRoleColor(user.role)}
                            variant="outlined"
                          />
                        </TableCell>

                        <TableCell>
                          <Chip
                            size="small"
                            label={user.locked ? "Locked" : "Active"}
                            color={user.locked ? "error" : "success"}
                            variant="outlined"
                          />
                        </TableCell>

                        <TableCell align="right">
                          <Stack
                            direction="row"
                            spacing={1}
                            justifyContent="flex-end"
                          >
                            <Button
                              size="small"
                              variant="outlined"
                              onClick={() => openResetDialog(user)}
                              sx={{
                                textTransform: "none",
                                borderRadius: "9px",
                              }}
                            >
                              Reset Password
                            </Button>

                            <Button
                              size="small"
                              color="error"
                              variant="outlined"
                              onClick={() => openDeleteDialog(user)}
                              sx={{
                                textTransform: "none",
                                borderRadius: "9px",
                              }}
                            >
                              Delete
                            </Button>
                          </Stack>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          )}
        </Paper>
      </Box>

      {/* Reset Password Dialog */}
      <Dialog
        open={resetDialogOpen}
        onClose={closeResetDialog}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle className="font-bold">
          Reset User Password
        </DialogTitle>

        <DialogContent>
          {selectedUser && (
            <Typography variant="body2" className="mb-4 text-slate-500">
              Reset password for {selectedUser.name} ({selectedUser.empId}).
            </Typography>
          )}

          <Stack spacing={2} className="mt-2">
            <TextField
              fullWidth
              type="password"
              label="New Password"
              value={resetPassword}
              onChange={(e) => setResetPassword(e.target.value)}
            />

            <TextField
              fullWidth
              type="password"
              label="Confirm New Password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
          </Stack>

          {errorMessage && (
            <Alert severity="error" className="mt-4">
              {errorMessage}
            </Alert>
          )}
        </DialogContent>

        <DialogActions className="p-4">
          <Button onClick={closeResetDialog} color="inherit">
            Cancel
          </Button>

          <Button
            variant="contained"
            onClick={handleResetPassword}
            disabled={resetMutation.isPending}
          >
            {resetMutation.isPending ? "Resetting..." : "Reset Password"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={deleteDialogOpen}
        onClose={closeDeleteDialog}
        fullWidth
        maxWidth="xs"
      >
        <DialogTitle className="font-bold">
          Delete User
        </DialogTitle>

        <DialogContent>
          <Typography variant="body2" className="text-slate-600">
            Are you sure you want to delete{" "}
            <strong>{selectedUser?.name}</strong>?
            This action cannot be undone from this screen.
          </Typography>

          {errorMessage && (
            <Alert severity="error" className="mt-4">
              {errorMessage}
            </Alert>
          )}
        </DialogContent>

        <DialogActions className="p-4">
          <Button onClick={closeDeleteDialog} color="inherit">
            Cancel
          </Button>

          <Button
            color="error"
            variant="contained"
            onClick={handleDelete}
            disabled={deleteMutation.isPending}
          >
            {deleteMutation.isPending ? "Deleting..." : "Delete User"}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default UserList;
