// src/utils/tokenStorage.js
const ACCESS_KEY  = 'access_token';
const REFRESH_KEY = 'refresh_token';

export const tokenStorage = {
  getAccess:  () => localStorage.getItem(ACCESS_KEY),
  getRefresh: () => localStorage.getItem(REFRESH_KEY),

  setTokens: ({ access_token, refresh_token }) => {
    if (access_token)  localStorage.setItem(ACCESS_KEY, access_token);
    if (refresh_token) localStorage.setItem(REFRESH_KEY, refresh_token);
  },

  clear: () => {
    localStorage.removeItem(ACCESS_KEY);
    localStorage.removeItem(REFRESH_KEY);
  },
};