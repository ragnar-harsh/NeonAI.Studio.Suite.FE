// src/middleware/ApiHttpClient.js
import axios from 'axios';
import { tokenStorage } from '../components/utils/TokenStorage';
import { normalizeError, isSilentError } from '../middleware/ErrorHandler';

import { toast } from '../components/toast/ToastProvider';

const ApiHttpClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://ragnar:8000',
  timeout: 30000,
  headers: { 'Content-Type': 'application/json' },
});

// ---- Request: attach bearer ----
ApiHttpClient.interceptors.request.use(
  (config) => {
    const token = tokenStorage.getAccess();
    if (token && !config.headers.Authorization) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    if (config.data instanceof FormData) {
      delete config.headers['Content-Type'];
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// ---- Response: normalize + toast ----
ApiHttpClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (isSilentError(error)) return Promise.reject(error);

    // normalizeError attaches userTitle / userMessage / status
    const { title, message } = normalizeError(error);

    // Per-request opt-out: ApiHttpClient.post(url, body, { __silent: true })
    const silent = error?.config?.__silent === true;
    if (!silent) {
      toast.error(title, message);
    }

    return Promise.reject(error);
  }
);

export default ApiHttpClient;