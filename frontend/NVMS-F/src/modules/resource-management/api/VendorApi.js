
import axiosClient from "../../../core/api/axiosClient";

/**
 * Creates a new vendor candidate.
 * Backend expects multipart/form-data.
 */
export const createVendor = async (formData) => {
  try {
    const response = await axiosClient.post(
      "/vendors/vendor-candidates",
      formData,
      {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      }
    );

    return response.data;
  } catch (error) {
    const backendMessage =
      error.response?.data?.message ||
      error.message ||
      "Failed to create vendor.";

    throw new Error(backendMessage);
  }
};

/**
 * Fetches all non-deleted vendor candidates.
 * Used in VendorList.jsx.
 */
export const getAllVendors = async () => {
  try {
    const response = await axiosClient.get(
      "/vendors/vendor-candidates"
    );

    return response.data;
  } catch (error) {
    throw new Error(
      error.response?.data?.message ||
      error.message ||
      "Failed to fetch vendors."
    );
  }
};

/**
 * Fetches one vendor's complete details.
 */
export const getVendorById = async (publicId) => {
  try {
    const response = await axiosClient.get(
      `/vendors/vendor-candidates/${publicId}`
    );

    return response.data;
  } catch (error) {
    throw new Error(
      error.response?.data?.message ||
      error.message ||
      "Failed to fetch vendor details."
    );
  }
};

/**
 * Updates vendor candidate details.
 * Backend expects application/json.
 */
export const updateVendor = async (publicId, vendorData) => {
  try {
    const response = await axiosClient.put(
      `/vendors/vendor-candidates/${publicId}`,
      vendorData,
      {
        headers: {
          "Content-Type": "application/json",
        },
      }
    );

    return response.data;
  } catch (error) {
    throw new Error(
      error.response?.data?.message ||
      error.message ||
      "Failed to update vendor."
    );
  }
};

/**
 * Soft-deletes a vendor candidate.
 */
export const deleteVendor = async (publicId) => {
  try {
    const response = await axiosClient.delete(
      `/vendors/vendor-candidates/${publicId}`
    );

    return response.data;
  } catch (error) {
    throw new Error(
      error.response?.data?.message ||
      error.message ||
      "Failed to delete vendor."
    );
  }
};
