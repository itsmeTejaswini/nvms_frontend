import { Link, useLocation } from "react-router-dom";
import { brandColors } from "../constants/brandConfig";

/**
 * NavItem Component
 * @param {React.ReactNode} icon - The icon element (e.g., Lucide or FontAwesome)
 * @param {string} label - The text to display next to the icon
 * @param {string} path - The route path for the link
 * @param {boolean} isCollapsed - Whether the sidebar is in collapsed mode
 */

export const NavItem = ({ icon, label, path, isCollapsed }) => {
  const location = useLocation();

  // Check if the current route matches the link path
  const isActive = location.pathname === path;

  return (
    <Link
      to={path}
      className={`flex items-center p-3 rounded-lg transition-colors group ${
        isActive
          ? "bg-slate-700 text-white shadow-md"
          : "text-slate-300 hover:bg-slate-800 hover:text-white"
      }`}
      style={{
        backgroundColor: isActive ? brandColors.sidebarBgActive : "transparent",
        color: isActive
          ? brandColors.sidebarTextActive
          : brandColors.sidebarText,
      }}
    >
      <div
        className="min-w-[24px]"
        style={{
          color: isActive ? brandColors.primary : brandColors.sidebarText,
        }}
      >
        {icon}
      </div>
      {!isCollapsed && (
        <span className="ml-4 font-medium whitespace-nowrap">{label}</span>
      )}
    </Link>
  );
};
