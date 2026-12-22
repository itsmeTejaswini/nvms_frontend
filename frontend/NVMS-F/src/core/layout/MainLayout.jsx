import { useState } from "react";
import { Outlet, useNavigate } from "react-router-dom";
import Sidebar from "../../common/components/Sidebar";
import Topbar from "../../common/components/Topbar";
import { AuthApi } from "../../modules/auth/api/AuthApi";
import { useAuth } from "../../core/context/AuthContext";
import { STORAGE_KEYS } from "../../common/constants/appConstants";

export function MainLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { logout } = useAuth();
  const navigate = useNavigate();

  // Standard Logout (Calls backend /auth/logout with refreshToken, then clears context)
  const handleLogout = async () => {
    try {
      const refreshToken = localStorage.getItem(STORAGE_KEYS.REFRESH_TOKEN);
      if (refreshToken) {
        await AuthApi.logout(refreshToken);
      }
    } catch (err) {
      console.error("Logout API error:", err);
    } finally {
      logout(); // Clears AuthContext state & local storage
      navigate("/login", { replace: true });
    }
  };

  // Logout All Devices (Calls backend /auth/logout/all, then clears context)
  const handleLogoutAll = async () => {
    try {
      await AuthApi.logoutAll();
    } catch (err) {
      console.error("Logout All API error:", err);
    } finally {
      logout(); // Clears AuthContext state & local storage
      navigate("/login", { replace: true });
    }
  };

  return (
    <div className="flex h-screen bg-slate-100 overflow-hidden">
      {/* Sidebar Component */}
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <Topbar
          onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
          onLogout={handleLogout}
          onLogoutAll={handleLogoutAll}
        />

        {/* Page Content Viewport */}
        <main className="flex-1 overflow-y-auto p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
