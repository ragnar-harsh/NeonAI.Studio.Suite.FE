// src/middleware/ApiHttpClient.js
import axios from 'axios';
import { toast } from '../components/toast/ToastProvider';
import { normalizeError, isSilentError } from './ErrorHandler';

const ApiHttpClient = axios.create({
  baseURL: import.meta.env.REACT_APP_API_URL || 'http://ragnar:8000',
  timeout: 30000,
});

ApiHttpClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) config.headers.Authorization = `Bearer ${token}`;

    if (config.data instanceof FormData) {
      delete config.headers['Content-Type'];
    } else if (!config.headers['Content-Type']) {
      config.headers['Content-Type'] = 'application/json';
    }
    return config;
  },
  (error) => Promise.reject(error)
);

ApiHttpClient.interceptors.response.use(
  (response) => response,
  (error) => {
    // The ENTIRE interceptor must never throw — otherwise every
    // consumer's `.catch` is bypassed and React crashes on boot.
    try {
      if (isSilentError(error)) return Promise.reject(error);

      const { title, message, status } = normalizeError(error);
      const silent = error?.config?.__silent === true;

      if (!silent) {
        try {
          // toast() can throw if ToastProvider isn't mounted yet
          // (e.g. health check fires before the provider renders).
          toast.error(title, message);
        } catch {
          // swallow toast failures — never crash the app over a toast
        }
      }

      if (status === 401) {
        // localStorage.removeItem('token');
        // window.location.href = '/login';
      }
    } catch {
      // swallow any unexpected interceptor error
    }

    // Always reject with the original error so callers can inspect it.
    return Promise.reject(error);
  }
);

export default ApiHttpClient;