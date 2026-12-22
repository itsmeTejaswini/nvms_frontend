import axiosClient from "../../../core/api/axiosClient";

export const UserService = {
  async createUser(userData) {
    const response = await axiosClient.post("/auth/users", userData);
    return response.data;
  },
  async getAllUsers() {
    const response = await axiosClient.get("/auth/users/all");
    return response.data;
  },
  async getAllActiveUsers() {
    const response = await axiosClient.get("/auth/users");
    return response.data;
  },
  async getAllDeletedUsers() {
    const response = await axiosClient.get("/auth/users/deleted");
    return response.data;
  },
  async updateUserRole(userPublicId, role) {
    const response = await axiosClient.patch(`/auth/users/${userPublicId}/role`, null, {
      params: { role },
    });
    return response.data;
  },
  async adminResetPassword(userPublicId, newPassword) {
    const response = await axiosClient.put(`/auth/admin/${userPublicId}/reset-password`, {
      newPassword,
    });
    return response.data;
  },
  async deleteUser(userPublicId) {
    const response = await axiosClient.delete(`/auth/users/${userPublicId}`);
    return response.data;
  },
};