
import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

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

import {
  Add as AddIcon,
  Search as SearchIcon,
  Visibility as VisibilityIcon,
  Refresh as RefreshIcon,
} from "@mui/icons-material";

import { getAllVendors } from "../api/VendorApi";
import { brandColors } from "../../../common/constants/brandConfig";

const formatDate = (date) => {
  if (!date) return "-";

  const parts = date.split("-");
  if (parts.length !== 3) return date;

  return `${parts[2]}-${parts[1]}-${parts[0]}`;
};

const formatCurrency = (amount) => {
  if (amount === null || amount === undefined) return "-";

  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
};

const getStatusColor = (status) => {
  switch (status) {
    case "ACTIVE":
      return { background: "#dcfce7", color: "#15803d" };
    case "PENDING":
      return { background: "#fef3c7", color: "#b45309" };
    case "REJECTED":
      return { background: "#fee2e2", color: "#b91c1c" };
    case "CLOSED":
      return { background: "#e2e8f0", color: "#475569" };
    default:
      return { background: "#f1f5f9", color: "#475569" };
  }
};

const SummaryCard = ({ title, count, color }) => (
  <Card
    elevation={0}
    sx={{
      border: "1px solid",
      borderColor: "divider",
      borderRadius: 3,
      height: "100%",
    }}
  >
    <CardContent>
      <Typography variant="body2" color="text.secondary">
        {title}
      </Typography>

      <Typography
        variant="h4"
        sx={{ fontWeight: 700, color, mt: 1 }}
      >
        {count}
      </Typography>
    </CardContent>
  </Card>
);

export default function VendorList() {
  const navigate = useNavigate();

  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const [selectedVendor, setSelectedVendor] = useState(null);
  const [detailsOpen, setDetailsOpen] = useState(false);

  const fetchVendors = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await getAllVendors();

      if (!response?.success) {
        throw new Error(
          response?.message || "Unable to fetch vendor candidates."
        );
      }

      // Exclude soft-deleted candidates from the normal vendor list.
      const activeRecords = (response.data || []).filter(
        (vendor) => vendor.deleted !== true
      );

      setVendors(activeRecords);
    } catch (err) {
      setError(err.message || "Failed to load vendors.");
      setVendors([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchVendors();
  }, [fetchVendors]);

  // Dashboard counts are calculated from backend data.
  const summary = useMemo(() => {
    return {
      total: vendors.length,
      pending: vendors.filter((v) => v.status === "PENDING").length,
      active: vendors.filter((v) => v.status === "ACTIVE").length,
      closed: vendors.filter((v) => v.status === "CLOSED").length,
      rejected: vendors.filter((v) => v.status === "REJECTED").length,
    };
  }, [vendors]);

  // Search and status filtering.
  const filteredVendors = useMemo(() => {
    const search = searchTerm.trim().toLowerCase();

    return vendors.filter((vendor) => {
      const matchesSearch =
        !search ||
        vendor.vendorId?.toLowerCase().includes(search) ||
        vendor.fullName?.toLowerCase().includes(search) ||
        vendor.department?.toLowerCase().includes(search) ||
        vendor.sourceCompany?.toLowerCase().includes(search) ||
        vendor.projectManagerInCharge?.toLowerCase().includes(search);

      const matchesStatus =
        statusFilter === "ALL" || vendor.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [vendors, searchTerm, statusFilter]);

  const openVendorDetails = (vendor) => {
    setSelectedVendor(vendor);
    setDetailsOpen(true);
  };

  const closeVendorDetails = () => {
    setDetailsOpen(false);
    setSelectedVendor(null);
  };

  return (
    <Box sx={{ p: { xs: 2, md: 4 } }}>
      {/* HEADER */}
      <Stack
        direction={{ xs: "column", sm: "row" }}
        justifyContent="space-between"
        alignItems={{ xs: "flex-start", sm: "center" }}
        spacing={2}
        sx={{ mb: 4 }}
      >
        <Box>
          <Typography
            variant="h4"
            component="h1"
            sx={{
              fontWeight: 700,
              color: brandColors.textHeading,
            }}
          >
            Vendor Management
          </Typography>

          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            Manage vendor employee requests and records.
          </Typography>
        </Box>

        <Stack direction="row" spacing={1}>
          <Button
            variant="outlined"
            startIcon={<RefreshIcon />}
            onClick={fetchVendors}
            disabled={loading}
            sx={{ textTransform: "none", borderRadius: 2 }}
          >
            Refresh
          </Button>

          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => navigate("/vendors/create")}
            sx={{
              backgroundColor: brandColors.primary,
              textTransform: "none",
              borderRadius: 2,
              px: 3,
              "&:hover": { backgroundColor: "#4338ca" },
            }}
          >
            Add New Vendor
          </Button>
        </Stack>
      </Stack>

      {/* SUMMARY CARDS */}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={2.4}>
          <SummaryCard
            title="Total Vendors"
            count={summary.total}
            color="#334155"
          />
        </Grid>

        <Grid item xs={12} sm={6} md={2.4}>
          <SummaryCard
            title="Pending"
            count={summary.pending}
            color="#d97706"
          />
        </Grid>

        <Grid item xs={12} sm={6} md={2.4}>
          <SummaryCard
            title="Active"
            count={summary.active}
            color="#15803d"
          />
        </Grid>

        <Grid item xs={12} sm={6} md={2.4}>
          <SummaryCard
            title="Closed"
            count={summary.closed}
            color="#475569"
          />
        </Grid>

        <Grid item xs={12} sm={6} md={2.4}>
          <SummaryCard
            title="Rejected"
            count={summary.rejected}
            color="#b91c1c"
          />
        </Grid>
      </Grid>

      {/* ERROR MESSAGE */}
      {error && (
        <Alert
          severity="error"
          sx={{ mb: 3 }}
          action={
            <Button color="inherit" size="small" onClick={fetchVendors}>
              Retry
            </Button>
          }
        >
          {error}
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
          border: "1px solid",
          borderColor: "divider",
          borderRadius: 3,
        }}
      >
        <TextField
          fullWidth
          size="small"
          placeholder="Search by Vendor ID, name, department or company..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon color="action" />
              </InputAdornment>
            ),
          }}
        />

        <FormControl size="small" sx={{ minWidth: { xs: "100%", md: 180 } }}>
          <Select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            displayEmpty
          >
            <MenuItem value="ALL">All Statuses</MenuItem>
            <MenuItem value="PENDING">Pending</MenuItem>
            <MenuItem value="ACTIVE">Active</MenuItem>
            <MenuItem value="REJECTED">Rejected</MenuItem>
            <MenuItem value="CLOSED">Closed</MenuItem>
          </Select>
        </FormControl>
      </Paper>

      {/* VENDOR TABLE */}
      <TableContainer
        component={Paper}
        elevation={0}
        sx={{
          border: "1px solid",
          borderColor: "divider",
          borderRadius: 3,
        }}
      >
        <Table sx={{ minWidth: 1250 }}>
          <TableHead sx={{ backgroundColor: "#f8fafc" }}>
            <TableRow>
              {[
                "Vendor ID",
                "Employee Name",
                "Department",
                "Source Company",
                "Project Manager",
                "Joining Date",
                "Contract Expiry",
                "Monthly Salary",
                "Status",
                "Action",
              ].map((heading) => (
                <TableCell
                  key={heading}
                  sx={{
                    fontWeight: 700,
                    color: "#64748b",
                    whiteSpace: "nowrap",
                  }}
                  align={heading === "Action" ? "right" : "left"}
                >
                  {heading}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>

          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={10} align="center" sx={{ py: 6 }}>
                  <CircularProgress size={30} />
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                    Loading vendor records...
                  </Typography>
                </TableCell>
              </TableRow>
            ) : filteredVendors.length === 0 ? (
              <TableRow>
                <TableCell colSpan={10} align="center" sx={{ py: 6 }}>
                  <Typography color="text.secondary">
                    {error
                      ? "Vendor records could not be loaded."
                      : "No vendor records found."}
                  </Typography>
                </TableCell>
              </TableRow>
            ) : (
              filteredVendors.map((vendor) => {
                const statusStyle = getStatusColor(vendor.status);

                return (
                  <TableRow key={vendor.publicId} hover>
                    <TableCell sx={{ whiteSpace: "nowrap" }}>
                      <Typography variant="body2" fontWeight={600}>
                        {vendor.vendorId}
                      </Typography>
                    </TableCell>

                    <TableCell>
                      <Typography
                        variant="body2"
                        fontWeight={600}
                        color={brandColors.textHeading}
                      >
                        {vendor.fullName}
                      </Typography>
                    </TableCell>

                    <TableCell>{vendor.department || "-"}</TableCell>

                    <TableCell>{vendor.sourceCompany || "-"}</TableCell>

                    <TableCell>
                      {vendor.projectManagerInCharge || "-"}
                    </TableCell>

                    <TableCell sx={{ whiteSpace: "nowrap" }}>
                      {formatDate(vendor.dateOfJoiningBel)}
                    </TableCell>

                    <TableCell sx={{ whiteSpace: "nowrap" }}>
                      {formatDate(vendor.contractExpiry)}
                    </TableCell>

                    <TableCell sx={{ whiteSpace: "nowrap" }}>
                      {formatCurrency(vendor.monthlySalary)}
                    </TableCell>

                    <TableCell>
                      <Chip
                        label={vendor.status}
                        size="small"
                        sx={{
                          fontWeight: 600,
                          backgroundColor: statusStyle.background,
                          color: statusStyle.color,
                        }}
                      />
                    </TableCell>

                    <TableCell align="right">
                      <IconButton
                        size="small"
                        color="primary"
                        title="View vendor details"
                        onClick={() => openVendorDetails(vendor)}
                      >
                        <VisibilityIcon fontSize="small" />
                      </IconButton>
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
        Showing {filteredVendors.length} of {vendors.length} vendors
      </Typography>

      {/* VENDOR DETAILS DIALOG */}
      <Dialog
        open={detailsOpen}
        onClose={closeVendorDetails}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle sx={{ fontWeight: 700 }}>
          Vendor Details
        </DialogTitle>

        <Divider />

        <DialogContent>
          {selectedVendor && (
            <Stack spacing={2} sx={{ pt: 1 }}>
              {[
                ["Vendor ID", selectedVendor.vendorId],
                ["Employee Name", selectedVendor.fullName],
                ["Email", selectedVendor.emailAddress],
                ["Phone", selectedVendor.phoneNumber],
                ["Aadhaar", selectedVendor.aadhaarMasked],
                ["Department", selectedVendor.department],
                ["Source Company", selectedVendor.sourceCompany],
                ["Project Manager", selectedVendor.projectManagerInCharge],
                ["Tier Category", selectedVendor.tierCategory],
                ["Level", selectedVendor.level],
                ["Monthly Salary", formatCurrency(selectedVendor.monthlySalary)],
                ["Total CTC", formatCurrency(selectedVendor.totalCtc)],
                ["Joining Date", formatDate(selectedVendor.dateOfJoiningBel)],
                ["Contract Expiry", formatDate(selectedVendor.contractExpiry)],
                ["Approved By", selectedVendor.approvedBy || "-"],
                ["Rejected By", selectedVendor.rejectedBy || "-"],
                ["Rejection Reason", selectedVendor.rejectionReason || "-"],
              ].map(([label, value]) => (
                <Box
                  key={label}
                  sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    gap: 2,
                  }}
                >
                  <Typography variant="body2" color="text.secondary">
                    {label}
                  </Typography>

                  <Typography
                    variant="body2"
                    fontWeight={600}
                    textAlign="right"
                  >
                    {value ?? "-"}
                  </Typography>
                </Box>
              ))}

              <Divider />

              <Typography fontWeight={700}>Uploaded Documents</Typography>

              {selectedVendor.documents?.length > 0 ? (
                selectedVendor.documents.map((document) => (
                  <Box key={document.publicId}>
                    <Typography variant="body2">
                      {document.documentType.replaceAll("_", " ")}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {document.originalFileName}
                    </Typography>
                  </Box>
                ))
              ) : (
                <Typography variant="body2" color="text.secondary">
                  No documents uploaded.
                </Typography>
              )}
            </Stack>
          )}
        </DialogContent>

        <DialogActions sx={{ p: 2 }}>
          <Button onClick={closeVendorDetails}>Close</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
