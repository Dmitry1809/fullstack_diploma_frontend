import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { ApiError, apiRequest } from '../api/client';
import type { LoginPayload, RegisterPayload, User } from '../types';

interface AuthState {
  user: User | null;
  initialized: boolean;
  loading: boolean;
  error: string | null;
  fieldErrors: Record<string, string>;
}

const initialState: AuthState = {
  user: null,
  initialized: false,
  loading: false,
  error: null,
  fieldErrors: {},
};

function extractFieldErrors(err: unknown): Record<string, string> {
  if (!(err instanceof ApiError) || !err.data) return {};
  const result: Record<string, string> = {};
  for (const [key, value] of Object.entries(err.data)) {
    if (Array.isArray(value) && value.length > 0) {
      result[key] = String(value[0]);
    } else if (typeof value === 'string') {
      result[key] = value;
    }
  }
  return result;
}

export const fetchCurrentUser = createAsyncThunk<User | null>(
  'auth/me',
  async () => {
    try {
      return await apiRequest<User>('/api/auth/me/');
    } catch {
      return null;
    }
  },
);

export const registerUser = createAsyncThunk<
  User,
  RegisterPayload,
  { rejectValue: { message: string; fields: Record<string, string> } }
>('auth/register', async (payload, { rejectWithValue }) => {
  try {
    return await apiRequest<User>('/api/auth/register/', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Не удалось зарегистрироваться.';
    return rejectWithValue({ message, fields: extractFieldErrors(err) });
  }
});

export const loginUser = createAsyncThunk<
  User,
  LoginPayload,
  { rejectValue: string }
>('auth/login', async (payload, { rejectWithValue }) => {
  try {
    return await apiRequest<User>('/api/auth/login/', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  } catch (err) {
    return rejectWithValue(
      err instanceof Error ? err.message : 'Неверный логин или пароль.',
    );
  }
});

export const logoutUser = createAsyncThunk('auth/logout', async () => {
  await apiRequest<void>('/api/auth/logout/', { method: 'POST' });
});

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    clearAuthErrors(state) {
      state.error = null;
      state.fieldErrors = {};
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCurrentUser.fulfilled, (state, action) => {
        state.user = action.payload;
        state.initialized = true;
      })
      .addCase(fetchCurrentUser.rejected, (state) => {
        state.user = null;
        state.initialized = true;
      })
      .addCase(registerUser.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.fieldErrors = {};
      })
      .addCase(registerUser.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload;
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload?.message ?? 'Ошибка регистрации.';
        state.fieldErrors = action.payload?.fields ?? {};
      })
      .addCase(loginUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.loading = false;
        state.user = action.payload;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Неверный логин или пароль.';
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.user = null;
        state.error = null;
      });
  },
});

export const { clearAuthErrors } = authSlice.actions;
export default authSlice.reducer;
