import axios from "axios";

// Using the backend port configured in index.js
const axiosInstance = axios.create({
  baseURL: "http://localhost:4000",
});

// Interceptor to inject the authorization token if it exists
axiosInstance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token"); // Assumes token is saved after login
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export default axiosInstance;