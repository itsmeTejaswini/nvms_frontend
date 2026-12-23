import { Routes, Route, Navigate } from "react-router-dom";

// 1. Imports for Layout and Security
import ProtectedRoute from "./ProtectedRoute";
import { MainLayout } from "../core/layout/MainLayout";
import {
  NotFoundPage,
  ForbiddenPage,
  MaintenancePage,
} from "../common/components/ErrorPages";
import { useAuth } from "../core/context/AuthContext";
import { useInactivityLogout } from "../common/components/useInactivityLogout";

// 2. Imports for Pages (Modules)
import AuthPage from "../modules/auth/pages/AuthPage";
import Dashboard from "../modules/analytics-audit/pages/Dashboard";
import UserList from "../modules/auth/pages/UserList";
import CreateUser from "../modules/auth/pages/CreateUser";
import VendorList from "../modules/resource-management/pages/VendorList";
// import CreateVendorPage from "../modules/candidate-creation/pages/CreateVendorPage";
import CreateVendorPage from "../modules/resource-management/pages/CreateVendorPage";
export default function AppRoutes() {
  const { user, logout } = useAuth();
  const { showWarning, countdown } = useInactivityLogout();

  return (
    <>
      {/* Inactivity Warning Modal (No buttons: closes on activity or logs out at 0) */}
      {showWarning && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl p-6 max-w-sm w-full shadow-2xl text-center">
            <h3 className="text-lg font-bold text-slate-800 mb-2">
              Inactivity Warning
            </h3>
            <p className="text-sm text-slate-600 mb-2">
              You have been inactive. You will be automatically logged out in{" "}
              <span className="font-bold text-rose-600">
                {countdown} seconds
              </span>
              .
            </p>
            <p className="text-xs text-slate-400">
              Move your mouse or press any key to stay logged in.
            </p>
          </div>
        </div>
      )}

      <Routes>
        {/* 1. Public Auth Routes */}
        {/* If user is logged in, don't let them see login page, send them to dashboard */}
        <Route path="/login" element={<AuthPage />} />
        <Route path="/maintenance" element={<MaintenancePage />} />
        <Route path="/forbidden" element={<ForbiddenPage />} />

        {/* 2. Protected Routes (Must be wrapped in MainLayout) */}
        {/* NOTE: You should wrap these in your MainLayout so they have the Sidebar/Topbar */}
        {/* Protected App Shell */}
        <Route element={<ProtectedRoute />}>
          <Route element={<MainLayout user={user} onLogout={logout} />}>
            <Route path="/dashboard" element={<Dashboard />} />

            {/* Restricted User Management (Only ADMIN & SUPERADMIN) */}
            <Route
              element={
                <ProtectedRoute allowedRoles={["SUPERADMIN", "ADMIN"]} />
              }
            >
              <Route path="/users" element={<UserList />} />
<Route path="/users/create" element={<CreateUser />} />
              {/* <Route path="/vendors" element={<VendorList />} /> */}
            </Route>

{/* NEW: Restricted Vendor Management (ADMIN, SUPERADMIN, and PROJECT_MANAGER) */}
<Route
              element={
                <ProtectedRoute allowedRoles={["SUPERADMIN", "ADMIN", "PROJECT_MANAGER"]} />
              }
            >
              <Route path="/vendors" element={<VendorList />} />
              <Route path="/vendors/create" element={<CreateVendorPage />} />
            </Route>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
          </Route>
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </>
  );
}
