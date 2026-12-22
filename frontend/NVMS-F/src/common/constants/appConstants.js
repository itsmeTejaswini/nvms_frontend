export const APP_ROUTES = Object.freeze({
  HOME: "/",
  LOGIN: "/login",
  DASHBOARD: "/dashboard",
  USERS: "/users",
});

console.log("[Config] Application Routes initialized:", APP_ROUTES);
console.table(APP_ROUTES);

export const STORAGE_KEYS = Object.freeze({
  ACCESS_TOKEN: "nvms_access_token",
  REFRESH_TOKEN: "nvms_refresh_token",
  USER_PROFILE: "nvms_user_profile",
});

console.log("STORAGE_KEYS initialized:", STORAGE_KEYS);
console.log("Access Token Key:", STORAGE_KEYS.ACCESS_TOKEN);
console.log("Is STORAGE_KEYS frozen?", Object.isFrozen(STORAGE_KEYS));
