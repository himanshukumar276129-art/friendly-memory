import axios, { AxiosHeaders } from "axios";
import {
  API_BASE_URL,
  clearStoredAuthTokens,
  getStoredAccessToken,
} from "./api";

const axiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    Accept: "application/json",
    "Content-Type": "application/json",
  },
});

axiosInstance.interceptors.request.use(
  (config) => {
    const token = getStoredAccessToken();
    const headers = AxiosHeaders.from(config.headers);

    if (token) {
      headers.set("Authorization", `Bearer ${token}`);
    }

    if (config.data instanceof FormData) {
      headers.delete("Content-Type");
    } else if (!headers.has("Content-Type")) {
      headers.set("Content-Type", "application/json");
    }

    config.headers = headers;
    return config;
  },
  (error) => Promise.reject(error),
);

axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      clearStoredAuthTokens();

      if (
        typeof window !== "undefined" &&
        !["/login", "/signup", "/forgot-password", "/reset-password"].some((path) =>
          window.location.pathname.startsWith(path),
        )
      ) {
        window.location.href = "/login";
      }
    }

    return Promise.reject(error);
  },
);

export default axiosInstance;
