export const ROLES = {
  SUPERADMIN: "SUPERADMIN",
  ADMIN: "ADMIN",
  PROJECT_MANAGER: "PROJECT_MANAGER",
  USER: "USER",
};

// Map paths to the roles allowed to access them
export const ROLE_PERMISSIONS = {
  [ROLES.SUPERADMIN]: [
    "/dashboard",
    "/resource-management",
    "/vendors",
    "/procurement",
    "/finance",
    "/settings",
  ],
  [ROLES.ADMIN]: [
    "/dashboard",
    "/resource-management",
    "/vendors",
    "/procurement",
    "/finance",
    "/settings",
  ],
  [ROLES.PROJECT_MANAGER]: [
    "/dashboard",
    "/resource-management",
    "/vendors",
    "/procurement",
  ],
  [ROLES.USER]: ["/dashboard"],
};
