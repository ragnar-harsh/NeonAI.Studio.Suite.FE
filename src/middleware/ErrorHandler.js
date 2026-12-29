// src/utils/errorHandler.js — top of file
import axios from 'axios';

export const extractErrorMessage = (error) => {
  const data = error?.response?.data;

  if (data) {
    // FastAPI: string detail
    if (typeof data.detail === 'string' && data.detail.trim()) {
      return data.detail.trim();
    }
    // FastAPI: Pydantic validation array → join msgs
    if (Array.isArray(data.detail) && data.detail.length) {
      const msgs = data.detail
        .map((d) => (typeof d === 'string' ? d : d?.msg))
        .filter(Boolean);
      if (msgs.length) return msgs.join('; ');
    }
    // Generic shapes
    if (typeof data.message === 'string' && data.message.trim()) return data.message.trim();
    if (typeof data.error === 'string' && data.error.trim()) return data.error.trim();
    if (typeof data.msg === 'string' && data.msg.trim()) return data.msg.trim();

    if (data.error && typeof data.error === 'object') {
      if (typeof data.error.message === 'string' && data.error.message.trim()) {
        return data.error.message.trim();
      }
    }
    if (Array.isArray(data)) {
      const msgs = data
        .map((d) => (typeof d === 'string' ? d : d?.message || d?.msg))
        .filter(Boolean);
      if (msgs.length) return msgs.join('; ');
    }
    if (typeof data === 'string' && data.trim()) return data.trim();
  }

  if (error?.code === 'ECONNABORTED' || /timeout/i.test(error?.message || '')) {
    return 'Request timed out. Please try again.';
  }
  if (error?.message === 'Network Error' || !error?.response) {
    return 'Network error — unable to reach the server.';
  }
  if (typeof error?.message === 'string' && error.message.trim()) {
    return error.message.trim();
  }
  return 'Something went wrong. Please try again.';
};

export const getErrorTitle = (error) => {
  const status = error?.response?.status;
  if (status === 400) return 'Bad Request';
  if (status === 401) return 'Unauthorized';
  if (status === 403) return 'Forbidden';
  if (status === 404) return 'Not Found';
  if (status === 405) return 'Method Not Allowed';
  if (status === 408) return 'Request Timeout';
  if (status === 409) return 'Conflict';
  if (status === 422) return 'Validation Error';
  if (status === 429) return 'Too Many Requests';
  if (status >= 500 && status < 600) return 'Server Error';
  if (status) return `Error ${status}`;
  if (error?.code === 'ECONNABORTED') return 'Timeout';
  if (error?.message === 'Network Error') return 'Network Error';
  return 'Error';
};

export const normalizeError = (error) => {
  const message = extractErrorMessage(error);
  const title = getErrorTitle(error);
  const status = error?.response?.status ?? null;
  if (error && typeof error === 'object') {
    error.userMessage = message;
    error.userTitle = title;
    error.status = status;
  }
  return { title, message, status, original: error };
};

export const isSilentError = (error) => {
  if (!error) return true;
  if (axios?.isCancel?.(error)) return true;
  if (error.code === 'ERR_CANCELED') return true;
  if (error.__silent === true) return true;
  return false;
};