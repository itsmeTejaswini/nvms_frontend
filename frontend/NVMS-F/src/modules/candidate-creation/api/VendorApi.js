// Using absolute imports as per our standard
import axiosClient from "../../../core/api/axiosClient";
  
/**
 * Creates a new vendor by sending multipart/form-data
 * @param {FormData} formData - The populated FormData object containing text and files
 * @returns {Promise<Object>} The backend response
 */
// VendorApi.js

export const createVendor = async (formData) => {
    try {
        // REMOVE "/api/v1" from the beginning of this string
        // because axiosClient already provides it via baseURL
        const response = await axiosClient.post("/vendors/vendor-candidates", formData, {
            headers: {
                "Content-Type": "multipart/form-data",
            },
        });
        return response.data;
    } catch (error) {
        // Extract the exact message from your ApiResponse object
        // Spring Boot / ApiResponse usually returns { success: false, message: "..." }
        const backendMessage = error.response?.data?.message || "Failed to create vendor.";
        throw new Error(backendMessage);
    }
};