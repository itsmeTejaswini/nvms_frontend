import { useState, useRef, useEffect } from "react";
import {
  Menu,
  AccountCircle,
  Logout,
  Devices,
  ExpandMore,
} from "@mui/icons-material";
import { useAuth } from "../../core/context/AuthContext";

export default function Topbar({ onToggleSidebar, onLogout, onLogoutAll }) {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);
  const { user } = useAuth();

  // Log when component mounts and when user data changes
  useEffect(() => {
    console.log("[Topbar] Component Mounted");
    console.log("[Topbar] Current User Data:", user);
  }, [user]);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        if (dropdownOpen) {
          console.log("[Topbar] Click detected outside. Closing dropdown.");
          setDropdownOpen(false);
        }
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      console.log("[Topbar] Cleaning up event listener");
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [dropdownOpen]);

  const handleToggleDropdown = () => {
    const newState = !dropdownOpen;
    console.log(`[Topbar] Dropdown toggle clicked. New state: ${newState}`);
    setDropdownOpen(newState);
  };

  const handleLogoutAction = () => {
    console.log("[Topbar] Initiating single logout...");
    setDropdownOpen(false);
    onLogout();
  };

  const handleLogoutAllAction = () => {
    console.log("[Topbar] Initiating logout from ALL devices...");
    setDropdownOpen(false);
    onLogoutAll();
  };

  return (
    <header className="h-16 bg-white border-b border-slate-200 px-6 flex items-center justify-between z-30 sticky top-0 shadow-sm">
      {/* Left: Mobile Sidebar Toggle */}
      <div className="flex items-center gap-4">
        <button
          onClick={() => {
            console.log("[Topbar] Sidebar toggle clicked");
            onToggleSidebar();
          }}
          className="p-2 rounded-lg text-slate-600 hover:bg-slate-100 md:hidden focus:outline-none"
        >
          <Menu />
        </button>
        <h1 className="text-base font-semibold text-slate-800 hidden sm:block">
          NICSI & Vendor Management System
        </h1>
      </div>

      {/* Right: User Profile & Dropdown */}
      <div className="relative" ref={dropdownRef}>
        <button
          onClick={handleToggleDropdown}
          className="flex items-center gap-2 py-1.5 px-3 rounded-lg hover:bg-slate-100 transition-colors focus:outline-none"
        >
          <AccountCircle className="text-slate-500 text-3xl" />
          <div className="text-left hidden sm:block">
            <span className="block text-xs font-semibold text-slate-800">
              {user?.email || "Account"}
            </span>
            <span className="block text-[10px] text-slate-500 uppercase tracking-wider">
              {user?.role || "User"}
            </span>
          </div>
          <ExpandMore className="text-slate-400 text-sm" />
        </button>

        {/* Dropdown Menu */}
        {dropdownOpen && (
          <div className="absolute right-0 mt-2 w-64 bg-white rounded-xl shadow-xl border border-slate-200 py-2 z-50 animate-in fade-in zoom-in-95 duration-150">
            <div className="px-4 py-2 border-b border-slate-100 sm:hidden">
              <p className="text-xs font-semibold text-slate-800">
                {user?.email}
              </p>
              <p className="text-[10px] text-slate-500 uppercase">
                {user?.role}
              </p>
            </div>

            <button
              onClick={handleLogoutAction}
              className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50 transition-colors text-left"
            >
              <Logout className="text-slate-400 text-lg" />
              Log Out
            </button>

            <button
              onClick={handleLogoutAllAction}
              className="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-rose-600 hover:bg-rose-50 transition-colors text-left border-t border-slate-100"
            >
              <Devices className="text-rose-400 text-lg" />
              Logout from All Devices
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
