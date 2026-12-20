import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { apiRequest } from '../api/client';
import type { AdminUserItem } from '../types';

interface AdminState {
  users: AdminUserItem[];
  loading: boolean;
  error: string | null;
}

const initialState: AdminState = {
  users: [],
  loading: false,
  error: null,
};

export const fetchAdminUsers = createAsyncThunk<AdminUserItem[]>(
  'admin/fetchUsers',
  async () => apiRequest<AdminUserItem[]>('/api/admin/users/'),
);

export const toggleUserAdmin = createAsyncThunk<
  AdminUserItem,
  { id: number; is_admin: boolean }
>('admin/toggleAdmin', async ({ id, is_admin }) =>
  apiRequest<AdminUserItem>(`/api/admin/users/${id}/`, {
    method: 'PATCH',
    body: JSON.stringify({ is_admin }),
  }),
);

export const deleteAdminUser = createAsyncThunk<number, number>(
  'admin/deleteUser',
  async (id) => {
    await apiRequest<void>(`/api/admin/users/${id}/`, { method: 'DELETE' });
    return id;
  },
);

const adminSlice = createSlice({
  name: 'admin',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchAdminUsers.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAdminUsers.fulfilled, (state, action) => {
        state.loading = false;
        state.users = action.payload;
      })
      .addCase(fetchAdminUsers.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message ?? 'Не удалось загрузить пользователей.';
      })
      .addCase(toggleUserAdmin.fulfilled, (state, action) => {
        const index = state.users.findIndex((u) => u.id === action.payload.id);
        if (index !== -1) {
          state.users[index] = action.payload;
        }
      })
      .addCase(deleteAdminUser.fulfilled, (state, action) => {
        state.users = state.users.filter((u) => u.id !== action.payload);
      });
  },
});

export default adminSlice.reducer;
