import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../core/context/AuthContext";
// import { ROLES, ROLE_PERMISSIONS } from "../common/constants/roles";

const ProtectedRoute = ({ allowedRoles }) => {
  const { isAuthenticated, user } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && user?.role && !allowedRoles.includes(user.role)) {
    return <Navigate to="/forbidden" replace />;
  }

  return <Outlet />;
};

export default ProtectedRoute;
