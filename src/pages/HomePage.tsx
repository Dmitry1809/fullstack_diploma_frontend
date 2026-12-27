import { Link } from 'react-router-dom';
import { useAppSelector } from '../store';

export function HomePage() {
  const user = useAppSelector((state) => state.auth.user);

  return (
    <section className="card">
      <h1>My Cloud — облачное хранилище файлов. Учебный дипломный проект студента</h1>
      <p>
        Загружайте документы и медиафайлы с комментариями, переименовывайте их,
        скачивайте на устройство и делитесь публичными ссылками.
        Учебный дипломный проект студента.
      </p>
      <div className="actions">
        {user ? (
          <>
            <Link className="btn btn-primary" to="/storage">
              Открыть хранилище
            </Link>
            {user.is_admin && (
              <Link className="btn" to="/admin">
                Панель администратора
              </Link>
            )}
          </>
        ) : (
          <>
            <Link className="btn btn-primary" to="/register">
              Регистрация
            </Link>
            <Link className="btn" to="/login">
              Вход
            </Link>
          </>
        )}
      </div>
    </section>
  );
}
