import axios from 'axios';
import { http } from './http';

export const setupInterceptors = (
  getAccessToken: () => string | null,
  refreshToken: () => Promise<void>,
) => {
  http.interceptors.request.use((config) => {
    const token = getAccessToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  });

  http.interceptors.response.use(
    (res) => res,
    async (error) => {
      if (error.response?.status === 401) {
        await refreshToken();
        return http(error.config);
      }
      return Promise.reject(error);
    },
  );
};
