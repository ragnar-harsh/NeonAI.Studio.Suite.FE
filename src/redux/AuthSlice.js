// src/store/slices/authSlice.js
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { AuthService } from '../services/AuthService';
import { tokenStorage } from '../components/utils/TokenStorage';
import { extractErrorMessage } from '../middleware/ErrorHandler';
import { setUser, clearUser } from './UserSlice';
import { toast } from '../components/toast/ToastProvider';


export const registerUser = createAsyncThunk(
  'auth/register',
  async (payload, { dispatch, rejectWithValue }) => {
    try {
      const { data } = await AuthService.registerUser(payload);
      if (data.access_token) {
        tokenStorage.setTokens(data);
        const me = data.user ?? (await AuthService.getMe()).data;
        dispatch(setUser(me));
      }
      toast.success('Account created', `Welcome, ${payload.name}!`);
      return data;
    } catch (err) {
      // Error toast already fired by ApiHttpClient interceptor
      return rejectWithValue(extractErrorMessage(err));
    }
  }
);

export const loginUser = createAsyncThunk(
  'auth/login',
  async ({ username, password }, { dispatch, rejectWithValue }) => {
    try {
      const { data } = await AuthService.loginUser({ username, password });
      tokenStorage.setTokens(data);

      let me = data.user;
      if (!me) {
        try {
          me = (await AuthService.getMe()).data;
        } catch (_) { /* non-fatal */ }
      }
      if (me) dispatch(setUser(me));

      toast.success('Logged in', `Welcome back${me?.name ? `, ${me.name}` : ''}!`);
      return data;
    } catch (err) {
      return rejectWithValue(extractErrorMessage(err));
    }
  }
);

export const logoutUser = createAsyncThunk(
  'auth/logout',
  async (_, { dispatch }) => {
    const refresh = tokenStorage.getRefresh();
    try {
      if (refresh) await AuthService.logoutUser({ refresh_token: refresh });
    } catch (_) { /* swallow — always clear client state */ }
    finally {
      tokenStorage.clear();
      dispatch(clearUser());
      toast.info('Logged out', 'See you next time.');
    }
  }
);

const initialState = {
  accessToken: tokenStorage.getAccess() || null,
  refreshToken: tokenStorage.getRefresh() || null,
  status: tokenStorage.getAccess() ? 'authenticated' : 'idle',
  error: null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    clearAuthError: (state) => { state.error = null; },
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
      .addCase(registerUser.pending, (s) => { s.status = 'loading'; s.error = null; })
      .addCase(registerUser.fulfilled, (s) => { s.status = 'authenticated'; })
      .addCase(registerUser.rejected, (s, a) => { s.status = 'error'; s.error = a.payload; })

      .addCase(loginUser.pending, (s) => { s.status = 'loading'; s.error = null; })
      .addCase(loginUser.fulfilled, (s, a) => {
        s.status = 'authenticated';
        s.accessToken = a.payload.access_token;
        s.refreshToken = a.payload.refresh_token;
      })
      .addCase(loginUser.rejected, (s, a) => { s.status = 'error'; s.error = a.payload; })

      .addCase(logoutUser.fulfilled, (s) => {
        s.accessToken = null; s.refreshToken = null; s.status = 'idle';
      });
  },
});

export const { clearAuthError, clearAuth } = authSlice.actions;
export const selectAuthStatus = (s) => s.auth.status;
export const selectAuthError  = (s) => s.auth.error;
export const selectIsAuth     = (s) => s.auth.status === 'authenticated';
export default authSlice.reducer;

