// // src/services/AuthService.js
// import ApiHttpClient from '../middleware/ApiHttpClient';

// const BASE = '/api/v1/auth';

// export const AuthService = {
//   registerUser: (payload) =>
//     ApiHttpClient.post(`${BASE}/register`, payload, { __silent: true }),

//   // loginUser: (payload) =>
//   //   ApiHttpClient.post(`${BASE}/login`, payload, { __silent: true }),

//   loginUser: ({ username, password }) => {
//     const form = new URLSearchParams();
//     form.append('username', username);
//     form.append('password', password);
//     return ApiHttpClient.post(`${BASE}/login`, form, {
//       headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
//       __silent: true,
//     });
//   },

//   refreshToken: (payload) =>
//     ApiHttpClient.post(`${BASE}/refresh`, payload, { __silent: true }),

//   logoutUser: (payload) =>
//     ApiHttpClient.post(`${BASE}/logout`, payload, { __silent: true }),

//   getMe: () =>
//     ApiHttpClient.get(`${BASE}/me`),
// };



// src/services/AuthService.js
import ApiHttpClient from '../middleware/ApiHttpClient';

const BASE = '/api/v1/auth';

export const AuthService = {
  registerUser: (payload) => ApiHttpClient.post(`${BASE}/register`, payload),
  // loginUser:    (payload) => ApiHttpClient.post(`${BASE}/login`, payload),

  loginUser: ({ username, password }) => {
    const form = new URLSearchParams();
    form.append('username', username);
    form.append('password', password);
    return ApiHttpClient.post(`${BASE}/login`, form, {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    });
  },


  refreshToken: (refresh_token) => ApiHttpClient.post(`${BASE}/refresh`, null, {
    params: { refresh_token },
  }),
  // logoutUser: (payload) => ApiHttpClient.post(`${BASE}/logout`, payload),
  logoutUser: ({ refresh_token }) =>
    ApiHttpClient.post(`${BASE}/logout`, null, {
      params: { refresh_token },
    }),

  getMe: () => ApiHttpClient.get(`${BASE}/me`),
};