import { type FormEvent, useEffect, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../store';
import {
  deleteFile,
  fetchFiles,
  renameFile,
  uploadFile,
} from '../store/filesSlice';
import type { StoredFile } from '../types';
import { formatBytes, formatDate } from '../utils/validation';

export function StoragePage() {
  const { userId } = useParams<{ userId: string }>();
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.auth.user);
  const { items, loading, uploading, error } = useAppSelector((state) => state.files);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [comment, setComment] = useState('');
  const [editingId, setEditingId] = useState<number | null>(null);
  const [newName, setNewName] = useState('');
  const [copiedId, setCopiedId] = useState<number | null>(null);

  const parsedUserId = userId ? Number(userId) : undefined;
  const targetUserId =
    user?.is_admin && parsedUserId && !Number.isNaN(parsedUserId)
      ? parsedUserId
      : user?.id;

  useEffect(() => {
    if (targetUserId) {
      dispatch(fetchFiles(user?.is_admin ? targetUserId : undefined));
    }
  }, [dispatch, targetUserId, user?.is_admin]);

  if (parsedUserId && !user?.is_admin && parsedUserId !== user?.id) {
    return <Navigate to="/storage" replace />;
  }

  const handleUpload = async (e: FormEvent) => {
    e.preventDefault();
    if (!selectedFile) return;

    const result = await dispatch(
      uploadFile({
        file: selectedFile,
        comment: comment.trim(),
        userId: user?.is_admin ? targetUserId : undefined,
      }),
    );

    if (uploadFile.fulfilled.match(result)) {
      setSelectedFile(null);
      setComment('');
      const fileInput = document.getElementById('upload-file-input') as HTMLInputElement | null;
      if (fileInput) fileInput.value = '';
    }
  };

  const handleRenameSubmit = async (id: number) => {
    const trimmed = newName.trim();
    if (!trimmed) return;
    await dispatch(renameFile({ id, original_name: trimmed }));
    setEditingId(null);
    setNewName('');
  };

  const handleCopyLink = async (file: StoredFile) => {
    const url =
      file.share_url ?? `${window.location.origin}/api/public/${file.public_token}/`;
    await navigator.clipboard.writeText(url);
    setCopiedId(file.id);
    window.setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <section className="card">
      <div className="page-head">
        <h1>
          {user?.is_admin && targetUserId && targetUserId !== user.id
            ? `Хранилище пользователя #${targetUserId}`
            : 'Файловое хранилище'}
        </h1>
        {user?.is_admin && targetUserId !== user.id && (
          <Link to="/admin">Назад к пользователям</Link>
        )}
      </div>

      <form className="upload-bar" onSubmit={handleUpload}>
        <input
          id="upload-file-input"
          type="file"
          onChange={(e) => setSelectedFile(e.target.files?.[0] ?? null)}
          required
        />
        <input
          type="text"
          placeholder="Комментарий к файлу"
          value={comment}
          onChange={(e) => setComment(e.target.value)}
        />
        <button className="btn btn-primary" type="submit" disabled={uploading || !selectedFile}>
          {uploading ? 'Загрузка...' : 'Загрузить'}
        </button>
      </form>

      {loading && <p className="status">Загрузка файлов...</p>}
      {error && <p className="error">{error}</p>}

      {!loading && items.length === 0 ? (
        <p className="status">В хранилище пока нет файлов.</p>
      ) : (
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Имя файла</th>
                <th>Комментарий</th>
                <th>Размер</th>
                <th>Загружен</th>
                <th>Последнее скачивание</th>
                <th>Операции</th>
              </tr>
            </thead>
            <tbody>
              {items.map((file) => (
                <tr key={file.id}>
                  <td>
                    {editingId === file.id ? (
                      <div className="inline-edit">
                        <input
                          type="text"
                          value={newName}
                          onChange={(e) => setNewName(e.target.value)}
                        />
                        <button type="button" onClick={() => handleRenameSubmit(file.id)}>
                          Сохранить
                        </button>
                        <button type="button" onClick={() => setEditingId(null)}>
                          Отмена
                        </button>
                      </div>
                    ) : (
                      file.original_name
                    )}
                  </td>
                  <td>{file.comment || '—'}</td>
                  <td>{formatBytes(file.size)}</td>
                  <td>{formatDate(file.uploaded_at)}</td>
                  <td>{formatDate(file.last_downloaded_at)}</td>
                  <td className="row-actions">
                    <a
                      href={`/api/files/${file.id}/download/?inline=1`}
                      target="_blank"
                      rel="noreferrer"
                    >
                      Просмотр
                    </a>
                    <a href={`/api/files/${file.id}/download/`} download={file.original_name}>
                      Скачать
                    </a>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(file.id);
                        setNewName(file.original_name);
                      }}
                    >
                      Переименовать
                    </button>
                    <button
                      type="button"
                      onClick={() => handleCopyLink(file)}
                    >
                      {copiedId === file.id ? 'Скопировано' : 'Копировать ссылку'}
                    </button>
                    <button type="button" onClick={() => dispatch(deleteFile(file.id))}>
                      Удалить
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
