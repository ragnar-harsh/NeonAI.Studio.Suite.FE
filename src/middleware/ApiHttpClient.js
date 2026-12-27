// // src/middleware/ApiHttpClient.js
// import axios from 'axios';
// import { toast } from '../components/toast/ToastProvider';
// import { normalizeError, isSilentError } from './ErrorHandler';

// const ApiHttpClient = axios.create({
//   baseURL: import.meta.env.REACT_APP_API_URL || 'http://ragnar:8000',
//   timeout: 30000, // fail fast instead of hanging
// });

// // ---- Request interceptor ----
// ApiHttpClient.interceptors.request.use(
//   (config) => {
//     const token = localStorage.getItem('token');
//     if (token) config.headers.Authorization = `Bearer ${token}`;

//     if (config.data instanceof FormData) {
//       delete config.headers['Content-Type'];
//     } else if (!config.headers['Content-Type']) {
//       config.headers['Content-Type'] = 'application/json';
//     }
//     return config;
//   },
//   (error) => Promise.reject(error)
// );

// // ---- Response interceptor ----
// ApiHttpClient.interceptors.response.use(
//   (response) => response,
//   (error) => {
//     // Let canceled requests bubble up silently
//     if (isSilentError(error)) return Promise.reject(error);

//     // Normalize → attaches userMessage / userTitle / status
//     const { title, message, status } = normalizeError(error);

//     // Allow individual requests to opt out of the global toast
//     // usage: ApiHttpClient.get(url, { __silent: true })  (custom flag)
//     const silent = error?.config?.__silent === true;

//     if (!silent) {
//       toast.error(title, message);
//     }

//     // Global 401 handling
//     if (status === 401) {
//       // localStorage.removeItem('token');
//       // window.location.href = '/login';
//     }

//     return Promise.reject(error);
//   }
// );

// export default ApiHttpClient;









// src/middleware/ApiHttpClient.js
import axios from 'axios';
import { tokenStorage } from '../components/utils/TokenStorage';

const ApiHttpClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000',
  headers: { 'Content-Type': 'application/json' },
});

// --- Request interceptor: attach access token ---
ApiHttpClient.interceptors.request.use((config) => {
  const token = tokenStorage.getAccess();
  if (token && !config.headers.Authorization) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// --- Response interceptor: refresh once on 401 ---
let isRefreshing = false;
let pendingQueue = []; // requests waiting for the new token

const processQueue = (error, token = null) => {
  pendingQueue.forEach((p) => (error ? p.reject(error) : p.resolve(token)));
  pendingQueue = [];
};

ApiHttpClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const original = error.config;

    // Don't try to refresh if the failing call *is* the refresh call, or already retried
    const isRefreshCall = original?.url?.includes('/auth/refresh');
    if (error.response?.status !== 401 || original._retry || isRefreshCall) {
      return Promise.reject(error);
    }

    const refreshToken = tokenStorage.getRefresh();
    if (!refreshToken) return Promise.reject(error);

    if (isRefreshing) {
      // Queue this request until refresh completes
      return new Promise((resolve, reject) => {
        pendingQueue.push({ resolve, reject });
      }).then((token) => {
        original.headers.Authorization = `Bearer ${token}`;
        return ApiHttpClient(original);
      });
    }

    original._retry = true;
    isRefreshing = true;

    try {
      const { data } = await axios.post(
        `${ApiHttpClient.defaults.baseURL}/api/v1/auth/refresh`,
        { refresh_token: refreshToken }
      );
      tokenStorage.setTokens(data);
      processQueue(null, data.access_token);
      original.headers.Authorization = `Bearer ${data.access_token}`;
      return ApiHttpClient(original);
    } catch (refreshError) {
      processQueue(refreshError, null);
      tokenStorage.clear();
      window.location.href = '/login'; // force re-login
      return Promise.reject(refreshError);
    } finally {
      isRefreshing = false;
    }
  }
);

export default ApiHttpClient;