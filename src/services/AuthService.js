// src/services/AuthService.js
import ApiHttpClient from "../middleware/ApiHttpClient";

export const AuthService = {
  registerUser: (payload) => ApiHttpClient.post(`/api/v1/auth/register`, payload),
  loginUser:    (payload) => ApiHttpClient.post('/api/v1/auth/login', payload),
  refreshToken: (payload) => ApiHttpClient.post(`/api/v1/auth/refresh`, payload),
  logoutUser:   (payload) => ApiHttpClient.post(`/api/v1/auth/logout`, payload),
  getMe:        ()        => ApiHttpClient.get(`/api/v1/auth/me`),
};