
import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import type { AuthUser, LoginRequest } from "@/types/auth.types";
import {
  loginUser as loginApi,
  getCurrentUser as getCurrentUserApi,
  logoutUser as logoutApi,
  refreshSession,
} from "@/services/auth/auth.service";
import { getApiErrorMessage } from "@/lib/api-error";

interface AuthState {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: string | null;
  isInitialized: boolean;
  isLoggingIn: boolean;
}

const initialState: AuthState = {
  user: null,
  isAuthenticated: false,
  isLoading: false,
  error: null,
  isInitialized: false,
  isLoggingIn: false,
};

// Login thunk
export const loginThunk = createAsyncThunk<
  AuthUser,
  LoginRequest,
  { rejectValue: string }
>("auth/login", async (payload, { rejectWithValue }) => {
  try {
    return await loginApi(payload);
  } catch (error) {
    return rejectWithValue(getApiErrorMessage(error));
  }
});

// Fetch currently authenticated user
export const fetchCurrentUser = createAsyncThunk<
  AuthUser,
  void,
  { rejectValue: string }
>("auth/getCurrentUser", async (_, { rejectWithValue }) => {
  try {
    return await getCurrentUserApi();
  } catch (error) {
    return rejectWithValue(getApiErrorMessage(error));
  }
});

// Initialize authentication and restore session
export const initializeAuth = createAsyncThunk(
  "auth/initialize",
  async (): Promise<AuthUser | null> => {
    try {
      return await getCurrentUserApi();
    } catch {
      try {
        await refreshSession();
        return await getCurrentUserApi();
      } catch {
        return null;
      }
    }
  }
);

// Logout thunk
export const logoutThunk = createAsyncThunk<
  void,
  void,
  { rejectValue: string }
>("auth/logout", async (_, { rejectWithValue }) => {
  try {
    await logoutApi();
  } catch (error) {
    return rejectWithValue(getApiErrorMessage(error));
  }
});

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setCredentials: (state, action: { payload: AuthUser }) => {
      state.user = action.payload;
      state.isAuthenticated = true;
      state.error = null;
    },

    clearCredentials: (state) => {
      state.user = null;
      state.isAuthenticated = false;
      state.error = null;
    },

    setAuthLoading: (state, action: { payload: boolean }) => {
      state.isLoading = action.payload;
    },

    setAuthError: (state, action: { payload: string | null }) => {
      state.error = action.payload;
    },
  },

  extraReducers: (builder) => {
    // Login
    builder
      .addCase(loginThunk.pending, (state) => {
        state.isLoggingIn = true;
        state.error = null;
      })
      .addCase(loginThunk.fulfilled, (state, action) => {
        state.isLoggingIn = false;
        state.user = action.payload;
        state.isAuthenticated = true;
        state.isInitialized = true;
        state.error = null;
      })
      .addCase(loginThunk.rejected, (state, action) => {
        state.isLoggingIn = false;
        state.error = action.payload ?? "Login failed";
      });

    // Fetch current user
    builder
      .addCase(fetchCurrentUser.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(fetchCurrentUser.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload;
        state.isAuthenticated = true;
        state.error = null;
        state.isInitialized = true;
      })
      .addCase(fetchCurrentUser.rejected, (state) => {
        state.isLoading = false;
        state.user = null;
        state.isAuthenticated = false;
        state.isInitialized = true;
      });

      // Initialize authentication
      builder
        .addCase(initializeAuth.pending, (state) => {
          state.isLoading = true;
        })
        .addCase(initializeAuth.fulfilled, (state, action) => {
          state.isLoading = false;
          state.isInitialized = true;
          state.user = action.payload;
          state.isAuthenticated = Boolean(action.payload);
          state.error = null;
        })
        .addCase(initializeAuth.rejected, (state) => {
          state.isLoading = false;
          state.isInitialized = true;
          state.user = null;
          state.isAuthenticated = false;
        });

    // Logout
    builder
      .addCase(logoutThunk.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(logoutThunk.fulfilled, (state) => {
        state.isLoading = false;
        state.user = null;
        state.isAuthenticated = false;
        state.error = null;
      })
      .addCase(logoutThunk.rejected, (state, action) => {
        state.isLoading = false;
        state.error = action.payload ?? "Logout failed";
      });
  },
});

export const {
  setCredentials,
  clearCredentials,
  setAuthLoading,
  setAuthError,
} = authSlice.actions;

export default authSlice.reducer;
