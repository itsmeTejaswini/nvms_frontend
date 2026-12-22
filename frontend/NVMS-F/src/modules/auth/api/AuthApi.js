// import axiosClient from "../../../core/api/axiosClient";

// export const AuthApi = {
//   async login(credentials) {
//     console.log("login", credentials);
//     return await axiosClient.post("/auth/login", credentials);
//   },

//   async logout(refreshToken) {
//     console.log("refresh", refreshToken);
//     return await axiosClient.post("/auth/logout", { refreshToken });
//   },

//   async logoutAll() {
//     console.log("logoutall");
//     return await axiosClient.post("/auth/logout/all");
//   },

//   async forgotPassword(payload) {
//     console.log("logout", payload);
//     return await axiosClient.post("/auth/forgot-password", payload);
//   },
// };

import axiosClient from "../../../core/api/axiosClient";

export const AuthApi = {
  async login(credentials) {
    console.log("[AuthApi] Attempting login with credentials:", credentials);
    try {
      const response = await axiosClient.post("/auth/login", credentials);
      console.log("[AuthApi] Login successful:", response.data);
      return response;
    } catch (error) {
      console.error(
        "[AuthApi] Login failed:",
        error.response?.data || error.message
      );
      throw error;
    }
  },

  async logout(refreshToken) {
    console.log("[AuthApi] Attempting logout with token:", refreshToken);
    try {
      const response = await axiosClient.post("/auth/logout", { refreshToken });
      console.log("[AuthApi] Logout successful");
      return response;
    } catch (error) {
      console.error(
        "[AuthApi] Logout failed:",
        error.response?.data || error.message
      );
      throw error;
    }
  },

  async logoutAll() {
    console.log("[AuthApi] Attempting logout all sessions...");
    try {
      const response = await axiosClient.post("/auth/logout/all");
      console.log("[AuthApi] Logout all successful");
      return response;
    } catch (error) {
      console.error(
        "[AuthApi] Logout all failed:",
        error.response?.data || error.message
      );
      throw error;
    }
  },

  async forgotPassword(payload) {
    console.log("[AuthApi] Requesting password reset for payload:", payload);
    try {
      const response = await axiosClient.post("/auth/forgot-password", payload);
      console.log("[AuthApi] Password reset request sent successfully");
      return response;
    } catch (error) {
      console.error(
        "[AuthApi] Password reset request failed:",
        error.response?.data || error.message
      );
      throw error;
    }
  },

  // async refreshToken(refreshToken) {
  //   console.log(
  //     "[AuthApi] Attempting refresh access token with refresh token:",
  //     refreshToken
  //   );
  //   try {
  //     const response = await axiosClient.post("/auth/refresh", {
  //       refreshToken,
  //     });
  //     console.log("[AuthApi] Access Token refresh successful");
  //     return response;
  //   } catch (error) {
  //     console.error(
  //       "[AuthApi] Access Token refresh failed:",
  //       error.response?.data || error.message
  //     );
  //     throw error;
  //   }
  // },
};
