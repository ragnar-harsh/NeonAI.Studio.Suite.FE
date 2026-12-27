// src/utils/errorHandler.js

/**
 * Extract the most relevant human-readable message from an error object.
 * Priority: backend payload → axios error → generic fallback.
 * Never throws.
 */
export const extractErrorMessage = (error) => {
  try {
    // 1. Backend structured responses (FastAPI / DRF / custom)
    const data = error?.response?.data;

    if (data) {
      // FastAPI: { detail: "..." } or { detail: [{ msg, loc, type }] }
      if (typeof data.detail === 'string' && data.detail.trim()) {
        return data.detail.trim();
      }
      if (Array.isArray(data.detail) && data.detail.length) {
        const msgs = data.detail
          .map((d) => (typeof d === 'string' ? d : d?.msg))
          .filter(Boolean);
        if (msgs.length) return msgs.join('; ');
      }

      // Generic shapes
      if (typeof data.message === 'string' && data.message.trim()) {
        return data.message.trim();
      }
      if (typeof data.error === 'string' && data.error.trim()) {
        return data.error.trim();
      }
      if (typeof data.msg === 'string' && data.msg.trim()) {
        return data.msg.trim();
      }

      // Nested error object: { error: { message: "..." } }
      if (data.error && typeof data.error === 'object') {
        if (typeof data.error.message === 'string' && data.error.message.trim()) {
          return data.error.message.trim();
        }
      }

      // Array of errors
      if (Array.isArray(data)) {
        const msgs = data
          .map((d) => (typeof d === 'string' ? d : d?.message || d?.msg))
          .filter(Boolean);
        if (msgs.length) return msgs.join('; ');
      }

      if (typeof data === 'string' && data.trim()) return data.trim();
    }

    // 2. Axios-level messages (timeout, network, etc.)
    if (error?.code === 'ECONNABORTED' || /timeout/i.test(error?.message || '')) {
      return 'Request timed out. Please try again.';
    }
    if (error?.message === 'Network Error' || !error?.response) {
      return 'Network error — unable to reach the server.';
    }

    // 3. Axios default message
    if (typeof error?.message === 'string' && error.message.trim()) {
      return error.message.trim();
    }
  } catch {
    // fall through to generic message
  }

  return 'Something went wrong. Please try again.';
};

/**
 * Map HTTP status → short title (used as toast title).
 * Never throws.
 */
export const getErrorTitle = (error) => {
  try {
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
  } catch {
    // fall through
  }
  return 'Error';
};

/**
 * Normalize an axios error into a consistent shape:
 *   { title, message, status, original }
 */
export const normalizeError = (error) => {
  const message = extractErrorMessage(error);
  const title = getErrorTitle(error);
  let status = null;
  try {
    status = error?.response?.status ?? null;
  } catch {
    status = null;
  }

  if (error && typeof error === 'object') {
    try {
      error.userMessage = message;
      error.userTitle = title;
      error.status = status;
    } catch {
      // frozen / sealed error object — ignore
    }
  }

  return { title, message, status, original: error };
};

/**
 * Should this error be shown to the user?
 * (e.g. skip toasts for canceled requests)
 *
 * NOTE: avoids importing axios entirely — axios.isCancel is just
 * checking for the __CANCEL__ marker (and ERR_CANCELED code).
 */
export const isSilentError = (error) => {
  if (!error) return true;
  if (error.__CANCEL__ === true) return true;          // axios cancel marker
  if (error.code === 'ERR_CANCELED') return true;      // axios v1 cancel code
  if (error.name === 'CanceledError') return true;     // axios v1 cancel name
  if (error.__silent === true) return true;            // custom opt-out
  return false;
};