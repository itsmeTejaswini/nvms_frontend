import { useState, useEffect, useMemo } from "react";
import { NavLink, useLocation } from "react-router-dom";
import {
  Dashboard,
  People,
  Store,
  AccountBalance,
  KeyboardArrowDown,
  ChevronLeft,
  ChevronRight,
  Menu,
} from "@mui/icons-material";
import { useAuth } from "../../core/context/AuthContext";

export default function Sidebar({ onClose }) {
  const { user } = useAuth();
  const role = user?.role;
  const location = useLocation();

  const [isCollapsed, setIsCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [openSubmenu, setOpenSubmenu] = useState(null);

  const navItems = useMemo(
    () => [
      {
        label: "Dashboard",
        path: "/dashboard",
        icon: <Dashboard sx={{ fontSize: 20 }} />,
      },
      ...(["SUPERADMIN", "ADMIN"].includes(role)
        ? [
            {
              label: "User Management",
              path: "/users",
              icon: <People sx={{ fontSize: 20 }} />,
            },
          ]
        : []),
      ...(["SUPERADMIN", "ADMIN", "PROJECT_MANAGER"].includes(role)
        ? [
            {
              label: "Vendor Management",
              icon: <Store sx={{ fontSize: 20 }} />,
              children: [
                { label: "Vendor List", path: "/vendors", end: true },
                { label: "Create Vendor", path: "/vendors/create" },
              ],
            },
          ]
        : []),
      {
        label: "Finance",
        path: "/finance",
        icon: <AccountBalance sx={{ fontSize: 20 }} />,
      },
    ],
    [role]
  );

  useEffect(() => {
    const activeParent = navItems.find((item) =>
      item.children?.some((child) =>
        child.end
          ? location.pathname === child.path
          : location.pathname.startsWith(child.path)
      )
    );

    if (activeParent) {
      setOpenSubmenu(activeParent.label);
    } else {
      setOpenSubmenu(null);
    }
  }, [location.pathname, navItems]);

  const handleToggleSubmenu = (label) => {
    if (isCollapsed) {
      setIsCollapsed(false);
      setOpenSubmenu(label);
      return;
    }
    setOpenSubmenu((prev) => (prev === label ? null : label));
  };

  return (
    <>
      {/* Mobile Trigger Button */}
      <button
        onClick={() => setMobileOpen(true)}
        aria-label="Open navigation"
        className="fixed top-4 left-4 z-30 md:hidden p-2.5 rounded-xl bg-[#0B101E]/90 text-slate-200 border border-white/10 shadow-lg backdrop-blur-md"
      >
        <Menu fontSize="small" />
      </button>

      {/* Mobile Backdrop */}
      {mobileOpen && (
        <div
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm z-40 md:hidden transition-opacity"
        />
      )}

      <aside
        className={`fixed md:static inset-y-0 left-0 z-50 flex flex-col bg-[#080C16] text-slate-400 border-r border-white/[0.06] transition-[width,transform] duration-500 ease-[cubic-bezier(0.4,0,0.2,1)] select-none ${
          mobileOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        } ${isCollapsed ? "w-[84px]" : "w-72"}`}
      >
        {/* Ambient Top Glow */}
        <div className="pointer-events-none absolute top-0 left-0 right-0 h-40 bg-gradient-to-b from-indigo-500/[0.08] to-transparent" />

        {/* 
          NEW DESIGN: THE GLOWING EDGE TOGGLE 
          This replaces the floating button. It is a vertical pill on the edge.
        */}
        <div
          onClick={() => setIsCollapsed((prev) => !prev)}
          className={`hidden md:flex absolute -right-1 top-1/2 -translate-y-1/2 z-[60] cursor-pointer group items-center justify-center`}
        >
          {/* The Glowing Pill Shape */}
          <div
            className={`w-1.5 h-24 rounded-full transition-all duration-500 ease-in-out shadow-[0_0_15px_rgba(99,102,241,0.6)] ${
              isCollapsed 
                ? "bg-indigo-500/80 scale-y-110" 
                : "bg-indigo-600/40 group-hover:bg-indigo-500 group-hover:scale-y-125"
            }`}
          />
          
          {/* Invisible hit area to make clicking easy */}
          <div className="absolute inset-0 w-6 -right-3" />
        </div>

        {/* Brand Header */}
        <div className="h-20 flex items-center px-5 border-b border-white/[0.04] shrink-0">
          <div className="flex items-center gap-3.5 overflow-hidden">
            <div className="w-10 h-10 shrink-0 rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-violet-500 flex items-center justify-center shadow-[0_0_24px_rgba(99,102,241,0.4)] ring-1 ring-white/20">
              <span className="text-white font-extrabold text-base tracking-tighter">N</span>
            </div>
            {!isCollapsed && (
              <div className="transition-all duration-300 opacity-100 w-auto">
                <span className="text-white font-bold text-xl tracking-tight whitespace-nowrap">
                  NVMS<span className="text-indigo-400">.</span>
                </span>
                <p className="text-[11px] text-slate-500 font-medium tracking-wide whitespace-nowrap">
                  Enterprise Portal
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 px-3.5 py-6 space-y-1.5 overflow-y-auto overflow-x-visible custom-scrollbar">
          {!isCollapsed && (
            <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-widest text-slate-500/80">
              Menu
            </p>
          )}

          {navItems.map((item) => {
            const hasChildren = Boolean(item.children?.length);
            const isSubmenuOpen = openSubmenu === item.label;
            const isChildActive = item.children?.some((child) =>
              child.end
                ? location.pathname === child.path
                : location.pathname.startsWith(child.path)
            );

            if (hasChildren) {
              return (
                <div key={item.label} className="relative group/parent">
                  <button
                    type="button"
                    onClick={() => handleToggleSubmenu(item.label)}
                    className={`w-full flex items-center justify-between px-3.5 py-3 rounded-xl transition-all duration-200 ${
                      isChildActive
                        ? "bg-indigo-500/[0.12] text-indigo-300 ring-1 ring-indigo-500/25"
                        : isSubmenuOpen && !isCollapsed
                        ? "bg-white/[0.04] text-slate-200"
                        : "text-slate-400 hover:bg-white/[0.04] hover:text-slate-200"
                    }`}
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <span
                        className={`shrink-0 transition-colors ${
                          isChildActive ? "text-indigo-400" : "text-slate-400 group-hover/parent:text-slate-200"
                        }`}
                      >
                        {item.icon}
                      </span>
                      {!isCollapsed && (
                        <span className="font-medium text-[14px] whitespace-nowrap truncate">
                          {item.label}
                        </span>
                      )}
                    </div>

                    {!isCollapsed && (
                      <KeyboardArrowDown
                        sx={{ fontSize: 18 }}
                        className={`shrink-0 text-slate-500 transition-transform duration-200 ${
                          isSubmenuOpen ? "rotate-180 text-slate-300" : ""
                        }`}
                      />
                    )}
                  </button>

                  {/* Submenu */}
                  {!isCollapsed && (
                    <div
                      className={`grid transition-[grid-template-rows,opacity] duration-200 ease-out ${
                        isSubmenuOpen ? "grid-rows-[1fr] opacity-100 mt-1.5" : "grid-rows-[0fr] opacity-0"
                      }`}
                    >
                      <div className="overflow-hidden">
                        <div className="ml-6 pl-4 border-l border-white/[0.08] space-y-1 py-0.5">
                          {item.children.map((child) => (
                            <NavLink
                              key={child.path}
                              to={child.path}
                              end={child.end}
                              onClick={() => setMobileOpen(false)}
                              className={({ isActive }) =>
                                `group/child flex items-center gap-2.5 py-2 px-3 rounded-lg text-[13.5px] font-medium transition-all duration-150 ${
                                  isActive
                                    ? "bg-indigo-500 text-white shadow-[0_4px_14px_rgba(99,102,241,0.35)]"
                                    : "text-slate-400 hover:text-slate-100 hover:bg-white/[0.05]"
                                }`
                              }
                            >
                              {({ isActive }) => (
                                <>
                                  <span className={`w-1.5 h-1.5 rounded-full transition-all ${isActive ? "bg-white scale-110" : "bg-slate-600 group-hover/child:bg-slate-400"}`} />
                                  <span className="truncate">{child.label}</span>
                                </>
                              )}
                            </NavLink>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Collapsed Hover Popover */}
                  {isCollapsed && (
                    <div className="hidden md:block invisible opacity-0 translate-x-1 group-hover/parent:visible group-hover/parent:opacity-100 group-hover/parent:translate-x-0 transition-all duration-150 absolute left-full top-0 pl-3 z-50">
                      <div className="w-48 p-2 rounded-xl bg-[#0F1629]/95 backdrop-blur-xl border border-white/10 shadow-2xl space-y-1">
                        <div className="px-2.5 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400 border-b border-white/[0.06] mb-1">
                          {item.label}
                        </div>
                        {item.children.map((child) => (
                          <NavLink
                            key={child.path}
                            to={child.path}
                            end={child.end}
                            className={({ isActive }) =>
                              `block px-3 py-2 rounded-lg text-[13px] font-medium transition-colors ${
                                isActive ? "bg-indigo-500 text-white" : "text-slate-300 hover:bg-white/[0.07] hover:text-white"
                              }`
                            }
                          >
                            {child.label}
                          </NavLink>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            }

            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={() => {
                  setOpenSubmenu(null);
                  setMobileOpen(false);
                }}
                title={isCollapsed ? item.label : undefined}
                className={({ isActive }) =>
                  `group flex items-center gap-3.5 px-3.5 py-3 rounded-xl text-[14px] font-medium transition-all duration-200 ${
                    isActive
                      ? "bg-gradient-to-r from-indigo-600 to-indigo-500 text-white shadow-[0_8px_20px_-6px_rgba(99,102,241,0.55)] ring-1 ring-white/15"
                      : "text-slate-400 hover:bg-white/[0.04] hover:text-slate-200"
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span className={`shrink-0 transition-transform duration-200 ${isActive ? "text-white" : "text-slate-400 group-hover:text-slate-200 group-hover:scale-105"}`}>
                      {item.icon}
                    </span>
                    {!isCollapsed && <span className="whitespace-nowrap truncate">{item.label}</span>}
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* User Profile Footer */}
        <div className="p-3.5 border-t border-white/[0.05] shrink-0">
          <div className={`flex items-center gap-3 p-2.5 rounded-2xl bg-white/[0.03] hover:bg-white/[0.06] border border-white/[0.06] transition-colors ${isCollapsed ? "justify-center" : ""}`}>
            <div className="relative w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 flex items-center justify-center text-white font-bold text-xs shadow-md shrink-0">
              {role ? role.substring(0, 2).toUpperCase() : "GU"}
              <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-400 ring-2 ring-[#080C16]" />
            </div>
            {!isCollapsed && (
              <div className="min-w-0 flex-1">
                <p className="text-[13px] font-semibold text-slate-200 truncate">{user?.name || "Administrator"}</p>
                <p className="text-[10px] text-indigo-400 font-bold uppercase tracking-wider truncate">{role || "GUEST"}</p>
              </div>
            )}
          </div>
        </div>
      </aside>
    </>
  );
}