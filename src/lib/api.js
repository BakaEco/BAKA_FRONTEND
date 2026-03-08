import axios from "axios";

export const API_BASE_URL = "http://localhost:8100/api/v1";

let token = localStorage.getItem("token");

export function setToken(next) {
  token = next;
  if (next) localStorage.setItem("token", next);
  else localStorage.removeItem("token");
}

let onUnauthorized = null;
export function setOnUnauthorized(fn) {
  onUnauthorized = typeof fn === "function" ? fn : null;
}

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: false,
});

api.interceptors.request.use((config) => {
  if (token) {
    config.headers = config.headers || {};
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (error) => {
    const status = error?.response?.status;
    const msg = error?.response?.data?.message || "";
    const code = error?.response?.data?.code || "";

    const looksExpired =
      status === 401 ||
      /expired|invalid token|unauthorized/i.test(msg) ||
      code === "TOKEN_EXPIRED" ||
      code === "UNAUTHORIZED";

    if (looksExpired) {
      setToken(null); // clear immediately

      if (typeof onUnauthorized === "function") {
        try {
          onUnauthorized(); // logout + redirect happens inside AuthProvider
        } catch (_) {}
      }
    }

    return Promise.reject(error);
  }
);

export default api;
