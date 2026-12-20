import { Link, useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../store';
import { logoutUser } from '../store/authSlice';

export function Navbar() {
  const user = useAppSelector((state) => state.auth.user);
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await dispatch(logoutUser());
    navigate('/');
  };

  return (
    <header className="navbar">
      <Link to="/" className="brand">
        My Cloud
      </Link>
      <nav className="nav-links">
        {user ? (
          <>
            <Link to="/storage">Моё хранилище</Link>
            {user.is_admin && <Link to="/admin">Администрирование</Link>}
            <span className="nav-user">{user.username}</span>
            <button type="button" onClick={handleLogout}>
              Выход
            </button>
          </>
        ) : (
          <>
            <Link to="/login">Вход</Link>
            <Link to="/register">Регистрация</Link>
          </>
        )}
      </nav>
    </header>
  );
}
