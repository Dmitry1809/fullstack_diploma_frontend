import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { apiRequest } from '../api/client';
import type { StoredFile } from '../types';

interface FilesState {
  items: StoredFile[];
  loading: boolean;
  uploading: boolean;
  error: string | null;
}

const initialState: FilesState = {
  items: [],
  loading: false,
  uploading: false,
  error: null,
};

export interface UpdateFilePayload {
  id: number;
  original_name?: string;
  comment?: string;
}

export const fetchFiles = createAsyncThunk<StoredFile[], number | undefined>(
  'files/fetch',
  async (userId) => {
    const query = userId ? `?user_id=${userId}` : '';
    return apiRequest<StoredFile[]>(`/api/files/${query}`);
  },
);

export const uploadFile = createAsyncThunk<
  StoredFile,
  { file: File; comment: string; userId?: number }
>('files/upload', async ({ file, comment, userId }) => {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('comment', comment);
  if (userId) {
    formData.append('user_id', String(userId));
  }
  return apiRequest<StoredFile>('/api/files/', {
    method: 'POST',
    body: formData,
  });
});

export const updateFile = createAsyncThunk<StoredFile, UpdateFilePayload>(
  'files/update',
  async ({ id, original_name, comment }) => {
    const body: Record<string, string> = {};
    if (original_name !== undefined) {
      body.original_name = original_name;
    }
    if (comment !== undefined) {
      body.comment = comment;
    }

    return apiRequest<StoredFile>(`/api/files/${id}/`, {
      method: 'PATCH',
      body: JSON.stringify(body),
    });
  },
);

export const renameFile = updateFile;

export const deleteFile = createAsyncThunk<number, number>(
  'files/delete',
  async (id) => {
    await apiRequest<void>(`/api/files/${id}/`, { method: 'DELETE' });
    return id;
  },
);

const filesSlice = createSlice({
  name: 'files',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchFiles.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchFiles.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(fetchFiles.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message ?? 'Не удалось загрузить список файлов.';
      })
      .addCase(uploadFile.pending, (state) => {
        state.uploading = true;
        state.error = null;
      })
      .addCase(uploadFile.fulfilled, (state, action) => {
        state.uploading = false;
        state.items.unshift(action.payload);
      })
      .addCase(uploadFile.rejected, (state, action) => {
        state.uploading = false;
        state.error = action.error.message ?? 'Не удалось загрузить файл.';
      })
      .addCase(updateFile.fulfilled, (state, action) => {
        const index = state.items.findIndex((f) => f.id === action.payload.id);
        if (index !== -1) {
          state.items[index] = action.payload;
        }
      })
      .addCase(updateFile.rejected, (state, action) => {
        state.error = action.error.message ?? 'Не удалось обновить файл.';
      })
      .addCase(deleteFile.fulfilled, (state, action) => {
        state.items = state.items.filter((f) => f.id !== action.payload);
      })
      .addCase(deleteFile.rejected, (state, action) => {
        state.error = action.error.message ?? 'Не удалось удалить файл.';
      });
  },
});

export default filesSlice.reducer;
