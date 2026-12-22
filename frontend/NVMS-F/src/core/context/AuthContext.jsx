/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useState } from "react";
import { STORAGE_KEYS } from "../../common/constants/appConstants";

const AuthContext = createContext(undefined);

export const AuthProvider = ({ children }) => {
  const [token, setToken] = useState(() => {
    const t = localStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN);
    if (t) console.log("[AuthContext] Initializing token from localStorage");
    return t;
  });

  // Initialize user from localStorage (to persist role on refresh)
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem(STORAGE_KEYS.USER_PROFILE);
    if (savedUser) {
      try {
        const parsedUser = JSON.parse(savedUser);
        console.log(
          "[AuthContext] Initializing user from localStorage:",
          parsedUser
        );
        return parsedUser;
      } catch (e) {
        console.error(
          "[AuthContext] Failed to parse user profile from localStorage",
          e
        );
        return null;
      }
    }
    return null;
  });

  const login = (accessToken, refreshToken, userProfile) => {
    console.log("[AuthContext] Login method called");

    // 1. Update Token
    if (accessToken) {
      localStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, accessToken);
      console.log("[AuthContext] Access token stored");
    }

    if (refreshToken) {
      localStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN, refreshToken);
      console.log(
        "[AuthContext] Refresh token stored successfully:",
        refreshToken
      );
    } else {
      console.warn(
        "[AuthContext] Warning: refreshToken was undefined or null during login!"
      );
    }

    // 2. Update User Profile (Role)
    if (userProfile) {
      localStorage.setItem(
        STORAGE_KEYS.USER_PROFILE,
        JSON.stringify(userProfile)
      );
      setUser(userProfile);
      console.log("[AuthContext] User profile stored:", userProfile);
    }
    setToken(accessToken);
  };

  const logout = () => {
    console.log("[AuthContext] Logout method called");

    // 1. Clear storage
    localStorage.removeItem(STORAGE_KEYS.ACCESS_TOKEN);
    localStorage.removeItem(STORAGE_KEYS.REFRESH_TOKEN);
    localStorage.removeItem(STORAGE_KEYS.USER_PROFILE);
    console.log("[AuthContext] LocalStorage cleared");

    // 2. Clear React State (CRITICAL: Added setUser(null))
    setToken(null);
    setUser(null);
    console.log("[AuthContext] React state cleared");
  };

  return (
    <AuthContext.Provider
      value={{ token, user, login, logout, isAuthenticated: !!token }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    console.error(
      "[AuthContext] useAuth error: Component must be wrapped in <AuthProvider>"
    );
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};
