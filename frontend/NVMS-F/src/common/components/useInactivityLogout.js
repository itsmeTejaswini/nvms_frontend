import { useEffect, useState, useCallback, useRef } from "react";
import { useAuth } from "../../core/context/AuthContext";
import { AuthApi } from "../../modules/auth/api/AuthApi";

// Use math for clarity and to avoid syntax errors
const INACTIVITY_TIME = 9 * 60 * 1000; // 9 Minutes in milliseconds of total silence before warning
const COUNTDOWN_DURATION = 60; // 60 Seconds countdown modal

export const useInactivityLogout = () => {
  const { logout, isAuthenticated } = useAuth();
  const [showWarning, setShowWarning] = useState(false);
  const [countdown, setCountdown] = useState(COUNTDOWN_DURATION);

  // Use refs for timers to prevent stale closures and unnecessary re-renders
  const inactivityTimerRef = useRef(null);
  const intervalTimerRef = useRef(null);

  const handleLogout = useCallback(async () => {
    // Clear any running timers immediately
    if (inactivityTimerRef.current) clearTimeout(inactivityTimerRef.current);
    if (intervalTimerRef.current) clearInterval(intervalTimerRef.current);
    try {
      const refreshToken = localStorage.getItem("nvms_refresh_token");
      if (refreshToken) await AuthApi.logout(refreshToken);
    } catch (e) {
      console.error("Logout error", e);
    } finally {
      logout();
      // Using replace instead of href prevents user from clicking "Back" into a dead session
      window.location.replace("/login");
    }
  }, [logout]);

  // Main function to reset/start the inactivity countdown cycle
  const resetTimers = useCallback(() => {
    // Clear existing timers
    if (inactivityTimerRef.current) clearTimeout(inactivityTimerRef.current);
    if (intervalTimerRef.current) clearInterval(intervalTimerRef.current);

    // If warning was active and user interacted, hide the warning
    setShowWarning(false);
    setCountdown(COUNTDOWN_DURATION);

    // Start the inactivity timer
    inactivityTimerRef.current = setTimeout(() => {
      setShowWarning(true);
      setCountdown(COUNTDOWN_DURATION);

      // Start the 60-second countdown interval
      intervalTimerRef.current = setInterval(() => {
        setCountdown((prev) => {
          if (prev <= 1) {
            clearInterval(intervalTimerRef.current);
            handleLogout();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }, INACTIVITY_TIME);
  }, [handleLogout]);

  useEffect(() => {
    if (!isAuthenticated) return;

    const events = ["mousemove", "keydown", "click", "scroll", "touchstart"];

    // Any activity anywhere on the window triggers resetTimers
    const handleUserActivity = () => {
      resetTimers();
    };

    // Add listeners
    events.forEach((event) =>
      window.addEventListener(event, handleUserActivity)
    );

    // Initial start on mount
    // resetTimers();

    // Instead of calling resetTimers() directly,
    // use setTimeout to avoid the "synchronous setState in effect" error.
    const timeoutId = setTimeout(() => {
      resetTimers();
    }, 0);

    return () => {
      // Cleanup
      clearTimeout(timeoutId); // Cleanup the initial delay timeout
      if (inactivityTimerRef.current) clearTimeout(inactivityTimerRef.current);
      if (intervalTimerRef.current) clearInterval(intervalTimerRef.current);
      events.forEach((event) =>
        window.removeEventListener(event, handleUserActivity)
      );
    };
  }, [isAuthenticated, resetTimers]); // Dependencies are now clean

  return { showWarning, countdown, handleLogout };
};
