import axios from "axios";
import { userManager } from "../auth/AuthContext";

// Estándar 8.7: Bearer automático y renovación en 401
export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
});

apiClient.interceptors.request.use(async (config) => {
  const user = await userManager.getUser();
  if (user?.access_token) {
    config.headers.Authorization = `Bearer ${user.access_token}`;
  }
  return config;
});

apiClient.interceptors.response.use(
  (r) => r,
  async (error) => {
    if (error.response?.status === 401) {
      try {
        await userManager.signinSilent();
      } catch {
        await userManager.signinRedirect();
      }
    }
    return Promise.reject(error);
  }
);
