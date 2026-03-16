import axiosInstance from "../api/axiosInstance";

/**
 * Sends the Google JWT to the backend to authenticate and retrieve session token/user
 * @param {string} token - The raw credential token from Google Identity 
 */
export const googleLoginService = async (credential) => {
    const response = await axiosInstance.post("/auth/google-login", { credential });
    return response.data;
};