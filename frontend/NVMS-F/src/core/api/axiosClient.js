import axios from "axios";
import { STORAGE_KEYS } from "../../common/constants/appConstants";

const axiosClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:8080/api/v1",
  headers: {
    "Content-Type": "application/json",
  },
});

let isRefreshing = false;
let failedQueue = [];

const processQueue = (error, token = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

// Request Interceptor
axiosClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    console.log(`[Axios Request] ${config.method.toUpperCase()} ${config.url}`);
    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor
axiosClient.interceptors.response.use(
  // (response) => response.data, // Automatically unwraps response.data
  (response) => response, // Return the whole response object
  async (error) => {
    const originalRequest = error.config;

    if (!error.response) {
      return Promise.reject(error);
    }

    const status = error.response.status;

    // 1. Handle Non-401 errors (Like your 400 Bad Request)
    if (status !== 401) {
      console.error(`[Axios Error] ${status}:`, error.response.data || error.message);
      return Promise.reject({
        status: status,
        message: error.response.data?.message || error.message || "An unexpected error occurred",
        errors: error.response.data?.data || null,
      });
    }

    // 2. Handle 401 Unauthorized
    if (status === 401 && !originalRequest._retry) {
      
      // Prevent infinite loops on auth endpoints
      if (
        originalRequest.url.includes("/auth/login") ||
        originalRequest.url.includes("/auth/refresh")
      ) {
        console.error("[Axios Interceptor] Critical Auth failure. Clearing session.");
        localStorage.clear();
        window.location.href = "/login";
        return Promise.reject(error);
      }

      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then((token) => {
            originalRequest.headers.Authorization = `Bearer ${token}`;
            return axiosClient(originalRequest);
          })
          .catch((err) => Promise.reject(err));
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const refreshToken = localStorage.getItem(STORAGE_KEYS.REFRESH_TOKEN);
        const currentAccessToken = localStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN);

        if (!refreshToken) throw new Error("No refresh token found.");

        console.log("[Axios Interceptor] Attempting to refresh access token...");

        // FIX: Use a clean axios instance for the refresh call to avoid interceptor loops
        const response = await axios.post(
          `${import.meta.env.VITE_API_BASE_URL || "http://172.195.120.210:8080/api/v1"}/auth/refresh`,
          { refreshToken },
          { 
            headers: { 
                "Content-Type": "application/json",
                // Some backends require the old token, some don't. 
                // If your backend fails, try removing this header:
                Authorization: `Bearer ${currentAccessToken}` 
            } 
          }
        );

        // FIX: Robust Data Extraction
        // The structure depends on your backend. Assuming { data: { accessToken: '...' } }
        const resData = response.data;
        const authData = resData.data ? resData.data : resData;
        const newAccessToken = authData.accessToken;

        if (!newAccessToken) throw new Error("No access token in response.");

        console.log("[Axios Interceptor] Token refreshed successfully.");
        
        // Update Storage
        localStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, newAccessToken);

        // Update defaults for future requests
        axiosClient.defaults.headers.common["Authorization"] = `Bearer ${newAccessToken}`;

        processQueue(null, newAccessToken);
        isRefreshing = false;

        // Retry the original request with the new token
        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
        return axiosClient(originalRequest);

      } catch (refreshError) {
        console.error("[Axios Interceptor] Refresh failed. Redirecting...", refreshError);
        processQueue(refreshError, null);
        isRefreshing = false;
        localStorage.clear();
        window.location.href = "/login";
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export default axiosClient;