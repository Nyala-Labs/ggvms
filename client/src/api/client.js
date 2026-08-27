import axios from 'axios';

const baseURL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export const TOKEN_KEY = 'vms_token';
export const PORTAL_TOKEN_KEY = 'portal_token';

export const api = axios.create({ baseURL });
export const portalApi = axios.create({ baseURL });

const injectToken = (config, key) => {
  const token = localStorage.getItem(key);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
};

api.interceptors.request.use((config) => injectToken(config, TOKEN_KEY));
portalApi.interceptors.request.use((config) => injectToken(config, PORTAL_TOKEN_KEY));

// Admin: on 401, drop token and go to login (unless already there).
api.interceptors.response.use(
  (res) => res,
  (error) => {
    if (error.response?.status === 401 && window.location.pathname !== '/login') {
      localStorage.removeItem(TOKEN_KEY);
      window.location.href = '/login';
    }
    return Promise.reject(error);
  },
);

// Portal: on 401, drop token and go to portal login (unless already there).
portalApi.interceptors.response.use(
  (res) => res,
  (error) => {
    if (error.response?.status === 401 && !window.location.pathname.startsWith('/portal')) {
      localStorage.removeItem(PORTAL_TOKEN_KEY);
      window.location.href = '/portal/login';
    }
    return Promise.reject(error);
  },
);

/** Pull the server's error message out of an axios error. */
export function apiErrorMessage(err, fallback = 'Something went wrong.') {
  return err?.response?.data?.message || err?.message || fallback;
}
