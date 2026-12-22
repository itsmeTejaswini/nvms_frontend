import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { AuthApi } from "../api/AuthApi";
import { useAuth } from "../../../core/context/AuthContext";
import { STORAGE_KEYS } from "../../../common/constants/appConstants";

export default function AuthPage() {
  const [view, setView] = useState("login"); // 'login' | 'forgot-step1' | 'forgot-step2'
  const navigate = useNavigate();
  const { login } = useAuth();

  // Login State to use 'identifier' (can be email or empId)
  const [loginData, setLoginData] = useState({ identifier: "", password: "" });

  // Combined Forgot Password State across steps
  const [forgotData, setForgotData] = useState({
    email: "",
    dob: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const handleLoginChange = (e) =>
    setLoginData({ ...loginData, [e.target.name]: e.target.value });

  const handleForgotChange = (e) =>
    setForgotData({ ...forgotData, [e.target.name]: e.target.value });

  // Handle Login Submit
  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    console.log("[AuthPage] Login attempt with:", loginData); // Log intent
    setLoading(true);
    setErrorMessage("");
    setSuccessMessage("");
    try {
      const response = await AuthApi.login(loginData);
      console.log("[AuthPage] Login API Response:", response); // Log response for debugging

      // 1. Extract data from response
      // response is the unwrapped ApiResponse object:
      // { success: true, message: "...", data: { accessToken, refreshToken, email, name, role, ... } }
      // const authData = response.data || response; // Fallback just in case
      // const accessToken = authData.accessToken;
      // const refreshToken = authData.refreshToken;

      // NEW CODE (Corrected)
      // Since your interceptor returns the WHOLE axios response object,
      // 'response.data' is the JSON object from your screenshot.
      const apiResponse = response.data;

      // The actual payload is inside the 'data' key of that JSON object
      const authData = apiResponse.data;

      if (!authData) {
        throw new Error("Login successful but no data payload received.");
      }

      const accessToken = authData.accessToken;
      const refreshToken = authData.refreshToken;
      const userProfile = {
        email: authData.email,
        name: authData.name,
        role: authData.role,
        loggedIn: authData.loggedIn,
      };

      // const { accessToken, role } = authData;

      if (!accessToken) {
        throw new Error("Login successful but no access token received.");
      }

      if (!refreshToken) {
        throw new Error("Login successful but no refresh token received.");
      }

      // 2. Call the context login method with correct parameters in order
      login(accessToken, refreshToken, userProfile);

      // 3. Update Local Storage for persistence
      // We store both the token and the profile so that when the user refreshes,
      // the app knows who they are.
      localStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, accessToken);
      localStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN, refreshToken);
      localStorage.setItem(
        STORAGE_KEYS.USER_PROFILE,
        JSON.stringify(userProfile)
      );

      console.log(
        "[AuthPage] Auth state and LocalStorage updated successfully."
      );

      // 4. Navigate to the protected dashboard
      navigate("/dashboard");
    } catch (err) {
      console.error("Login Error:", err);
      setErrorMessage(
        err.response?.data?.message ||
        err.message ||
        "Login failed. Please check your credentials."
      );
    } finally {
      setLoading(false);
    }
  };

  // Handle Forgot Password Submit
  // Step 1: Proceed from Email & DOB to Password Entry
  const handleStep1Submit = (e) => {
    e.preventDefault();
    console.log("[AuthPage] Forgot Password Step 1: Moving to Step 2");

    if (!forgotData.email || !forgotData.dob) {
      setErrorMessage("Please enter both email and date of birth.");
      return;
    }
    setErrorMessage("");
    setSuccessMessage("");
    setView("forgot-step2");
  };

  // Step 2: Final Submit to Backend API with all collected details
  const handleStep2Submit = async (e) => {
    e.preventDefault();
    console.log("[AuthPage] Forgot Password Step 2: Submitting reset request", {
      email: forgotData.email,
      dob: forgotData.dob,
    });

    if (forgotData.newPassword !== forgotData.confirmPassword) {
      setErrorMessage("New password and confirm password do not match.");
      return;
    }

    setLoading(true);
    setErrorMessage("");
    setSuccessMessage("");

    try {
      // Sends the complete payload required by your backend
      await AuthApi.forgotPassword({
        email: forgotData.email,
        dob: forgotData.dob,
        newPassword: forgotData.newPassword,
      });

      console.log("[AuthPage] Password reset successful");
      setSuccessMessage(
        "Password reset successfully. You can now log in with your new password."
      );
      setView("login");
      // Reset form fields
      setForgotData({
        email: "",
        dob: "",
        newPassword: "",
        confirmPassword: "",
      });
    } catch (err) {
      console.error("[AuthPage] Forgot Password error:", err);
      setErrorMessage(
        err.response?.data?.message ||
        "Password reset failed. Please check your details (Email and DOB must match records)."
      );
      // Send them back to step 1 if credentials fail validation
      setView("forgot-step1");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-100 px-4">
      <div className="max-w-md w-full bg-white rounded-xl shadow-lg p-8">
        {errorMessage && (
          <div className="mb-4 p-3 bg-rose-50 border border-rose-200 text-rose-600 text-sm rounded-lg">
            {errorMessage}
          </div>
        )}

        {successMessage && (
          <div className="mb-4 p-3 bg-emerald-50 border border-emerald-200 text-emerald-600 text-sm rounded-lg">
            {successMessage}
          </div>
        )}

        {/* LOGIN VIEW */}
        {view === "login" && (
          <div>
            <h2 className="text-2xl font-bold text-center text-slate-800 mb-6">
              NVMS Portal Login
            </h2>
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Email or Employee ID
                </label>
                <input
                  type="text"
                  name="identifier"
                  value={loginData.identifier}
                  onChange={handleLoginChange}
                  placeholder="Enter your email or employee ID"
                  required
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Password
                </label>
                <input
                  type="password"
                  name="password"
                  value={loginData.password}
                  onChange={handleLoginChange}
                  required
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div className="text-right">
                <button
                  type="button"
                  onClick={() => {
                    setView("forgot-step1");
                    setErrorMessage("");
                    setSuccessMessage("");
                  }}
                  className="text-xs text-indigo-600 font-medium hover:underline"
                >
                  Forgot Password?
                </button>
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-50"
              >
                {loading ? "Signing in..." : "Login"}
              </button>
            </form>
            <p className="mt-6 text-center text-sm text-slate-600">
              Don't have an account?{" "}
              <button className="text-indigo-600 font-semibold hover:underline">
                Contact Admin
              </button>
            </p>
          </div>
        )}

        {/* FORGOT PASSWORD - STEP 1 */}
        {view === "forgot-step1" && (
          <div>
            <h2 className="text-2xl font-bold text-center text-slate-800 mb-2">
              Reset Password
            </h2>
            <p className="text-xs text-slate-500 text-center mb-6">
              Enter your registered email and date of birth.
            </p>
            <form onSubmit={handleStep1Submit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Email Address
                </label>
                <input
                  type="email"
                  name="email"
                  value={forgotData.email}
                  onChange={handleForgotChange}
                  required
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Date of Birth
                </label>
                <input
                  type="date"
                  name="dob"
                  value={forgotData.dob}
                  onChange={handleForgotChange}
                  required
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2.5 bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-700 transition-colors"
              >
                Next
              </button>
            </form>
            <p className="mt-6 text-center text-sm text-slate-600">
              Remember your password?{" "}
              <button
                onClick={() => {
                  setView("login");
                  setErrorMessage("");
                  setSuccessMessage("");
                }}
                className="text-indigo-600 font-semibold hover:underline"
              >
                Back to Login
              </button>
            </p>
          </div>
        )}

        {/* FORGOT PASSWORD - STEP 2 */}
        {view === "forgot-step2" && (
          <div>
            <h2 className="text-2xl font-bold text-center text-slate-800 mb-2">
              Reset Password
            </h2>
            <p className="text-xs text-slate-500 text-center mb-6">
              Enter your new secure password.
            </p>
            <form onSubmit={handleStep2Submit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  New Password
                </label>
                <input
                  type="password"
                  name="newPassword"
                  value={forgotData.newPassword}
                  onChange={handleForgotChange}
                  required
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Confirm New Password
                </label>
                <input
                  type="password"
                  name="confirmPassword"
                  value={forgotData.confirmPassword}
                  onChange={handleForgotChange}
                  required
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setView("forgot-step1")}
                  className="w-1/3 py-2.5 bg-slate-200 text-slate-700 font-semibold rounded-lg hover:bg-slate-300 transition-colors"
                >
                  Back
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-2/3 py-2.5 bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-50"
                >
                  {loading ? "Resetting..." : "Submit Reset"}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
