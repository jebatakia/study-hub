import axios from 'axios';

export const TOKEN_KEY = 'studyhub_token';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  headers: { 'Content-Type': 'application/json' },
});

// Attach the JWT to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Log out on an expired / invalid session
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401 && localStorage.getItem(TOKEN_KEY)) {
      localStorage.removeItem(TOKEN_KEY);
      window.dispatchEvent(new Event('studyhub:logout'));
    }
    return Promise.reject(err);
  }
);

/** Turn an axios error into a readable message */
export function errorMessage(err, fallback = 'Something went wrong') {
  return err?.response?.data?.error || (err?.request && !err?.response ? 'Cannot reach the server' : fallback);
}

export default api;
