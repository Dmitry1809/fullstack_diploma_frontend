import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../store';
import {
  deleteAdminUser,
  fetchAdminUsers,
  toggleUserAdmin,
} from '../store/adminSlice';
import { formatBytes } from '../utils/validation';

export function AdminPage() {
  const dispatch = useAppDispatch();
  const currentUser = useAppSelector((state) => state.auth.user);
  const { users, loading, error } = useAppSelector((state) => state.admin);

  useEffect(() => {
    dispatch(fetchAdminUsers());
  }, [dispatch]);

  return (
    <section className="card">
      <h1>Управление пользователями</h1>
      {loading && <p className="status">Загрузка списка...</p>}
      {error && <p className="error">{error}</p>}

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Логин</th>
              <th>Полное имя</th>
              <th>Email</th>
              <th>Администратор</th>
              <th>Файлов</th>
              <th>Объём</th>
              <th>Действия</th>
            </tr>
          </thead>
          <tbody>
            {users.map((item) => {
              const isSelf = currentUser?.id === item.id;
              return (
                <tr key={item.id}>
                  <td>{item.username}</td>
                  <td>{item.full_name}</td>
                  <td>{item.email}</td>
                  <td>
                    <input
                      type="checkbox"
                      checked={item.is_admin}
                      disabled={isSelf}
                      onChange={(e) =>
                        dispatch(
                          toggleUserAdmin({
                            id: item.id,
                            is_admin: e.target.checked,
                          }),
                        )
                      }
                    />
                  </td>
                  <td>{item.files_count}</td>
                  <td>{formatBytes(item.total_size)}</td>
                  <td className="row-actions">
                    <Link to={`/storage/${item.id}`}>Хранилище</Link>
                    <button
                      type="button"
                      disabled={isSelf}
                      onClick={() => dispatch(deleteAdminUser(item.id))}
                    >
                      Удалить
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
