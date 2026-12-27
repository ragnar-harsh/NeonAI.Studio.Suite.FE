// src/store/slices/authSlice.js
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { AuthService } from '../services/AuthService';
import { tokenStorage } from '../components/utils/TokenStorage';
import { setUser, clearUser } from './UserSlice';

/* ---------- Thunks ---------- */

export const registerUser = createAsyncThunk(
  'auth/register',
  async (payload, { dispatch, rejectWithValue }) => {
    try {
      const { data } = await AuthService.registerUser(payload);
      // Backend may or may not return tokens on register.
      // If it does, log the user in immediately:
      if (data.access_token) {
        tokenStorage.setTokens(data);
        // Fetch user profile (or use data.user if returned)
        const me = data.user ?? (await AuthService.getMe()).data;
        dispatch(setUser(me));
      }
      return data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.detail ?? 'Registration failed');
    }
  }
);

export const loginUser = createAsyncThunk(
  'auth/login',
  async ({ username, password }, { dispatch, rejectWithValue }) => {
    try {
      // Backend expects OAuth2 form data OR JSON — adjust below.
      // We send JSON here; if your backend uses OAuth2PasswordRequestForm,
      // pass URLSearchParams instead (see note).
      const { data } = await AuthService.loginUser({ username, password });
      tokenStorage.setTokens(data);

      // Fetch the user profile so userSlice is populated
      const me = await AuthService.getMe();
      dispatch(setUser(me.data));
      return data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.detail ?? 'Invalid credentials');
    }
  }
);

export const logoutUser = createAsyncThunk(
  'auth/logout',
  async (_, { dispatch }) => {
    const refresh = tokenStorage.getRefresh();
    try {
      if (refresh) await AuthService.logoutUser({ refresh_token: refresh });
    } catch (_) {
      // swallow — logout should always succeed client-side
    } finally {
      tokenStorage.clear();
      dispatch(clearUser());
    }
  }
);

/* ---------- Slice ---------- */

const initialState = {
  accessToken:  tokenStorage.getAccess()  || null,
  refreshToken: tokenStorage.getRefresh() || null,
  status: tokenStorage.getAccess() ? 'authenticated' : 'idle', // idle|loading|authenticated|error
  error: null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setTokens: (state, action) => {
      state.accessToken  = action.payload.access_token;
      state.refreshToken = action.payload.refresh_token;
      tokenStorage.setTokens(action.payload);
    },
    clearAuth: (state) => {
      state.accessToken = null;
      state.refreshToken = null;
      state.status = 'idle';
      state.error = null;
      tokenStorage.clear();
    },
  },
  extraReducers: (builder) => {
    builder
      // register
      .addCase(registerUser.pending, (s) => { s.status = 'loading'; s.error = null; })
      .addCase(registerUser.fulfilled, (s) => { s.status = 'authenticated'; })
      .addCase(registerUser.rejected, (s, a) => { s.status = 'error'; s.error = a.payload; })

      // login
      .addCase(loginUser.pending, (s) => { s.status = 'loading'; s.error = null; })
      .addCase(loginUser.fulfilled, (s, a) => {
        s.status = 'authenticated';
        s.accessToken  = a.payload.access_token;
        s.refreshToken = a.payload.refresh_token;
      })
      .addCase(loginUser.rejected, (s, a) => { s.status = 'error'; s.error = a.payload; })

      // logout
      .addCase(logoutUser.fulfilled, (s) => {
        s.accessToken = null; s.refreshToken = null; s.status = 'idle';
      });
  },
});

export const { setTokens, clearAuth } = authSlice.actions;

/* ---------- Selectors ---------- */
export const selectAuthStatus  = (s) => s.auth.status;
export const selectAuthError   = (s) => s.auth.error;
export const selectIsAuth      = (s) => s.auth.status === 'authenticated';

export default authSlice.reducer;