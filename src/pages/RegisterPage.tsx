import { type FormEvent, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../store';
import { clearAuthErrors, registerUser } from '../store/authSlice';
import type { RegisterPayload } from '../types';
import { type RegisterErrors, validateRegister } from '../utils/validation';

export function RegisterPage() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { loading, error, fieldErrors } = useAppSelector((state) => state.auth);

  const [form, setForm] = useState<RegisterPayload>({
    username: '',
    full_name: '',
    email: '',
    password: '',
  });
  const [localErrors, setLocalErrors] = useState<RegisterErrors>({});

  useEffect(() => {
    dispatch(clearAuthErrors());
  }, [dispatch]);

  const mergedErrors = { ...fieldErrors, ...localErrors };

  const handleChange = (field: keyof RegisterPayload, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (localErrors[field]) {
      setLocalErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const validation = validateRegister(form);
    if (Object.keys(validation).length > 0) {
      setLocalErrors(validation);
      return;
    }

    const result = await dispatch(
      registerUser({
        ...form,
        username: form.username.trim(),
        full_name: form.full_name.trim(),
        email: form.email.trim(),
      }),
    );

    if (registerUser.fulfilled.match(result)) {
      navigate(result.payload.is_admin ? '/admin' : '/storage');
    }
  };

  return (
    <section className="card form-card">
      <h1>Регистрация</h1>
      <form onSubmit={handleSubmit} noValidate>
        <label className="field">
          <span>Логин</span>
          <input
            type="text"
            value={form.username}
            onChange={(e) => handleChange('username', e.target.value)}
            autoComplete="username"
          />
          {mergedErrors.username && <small className="error">{mergedErrors.username}</small>}
        </label>

        <label className="field">
          <span>Полное имя</span>
          <input
            type="text"
            value={form.full_name}
            onChange={(e) => handleChange('full_name', e.target.value)}
            autoComplete="name"
          />
          {mergedErrors.full_name && <small className="error">{mergedErrors.full_name}</small>}
        </label>

        <label className="field">
          <span>Email</span>
          <input
            type="email"
            value={form.email}
            onChange={(e) => handleChange('email', e.target.value)}
            autoComplete="email"
          />
          {mergedErrors.email && <small className="error">{mergedErrors.email}</small>}
        </label>

        <label className="field">
          <span>Пароль</span>
          <input
            type="password"
            value={form.password}
            onChange={(e) => handleChange('password', e.target.value)}
            autoComplete="new-password"
          />
          {mergedErrors.password && <small className="error">{mergedErrors.password}</small>}
        </label>

        {error && <p className="error">{error}</p>}

        <button className="btn btn-primary" type="submit" disabled={loading}>
          {loading ? 'Отправка...' : 'Зарегистрироваться'}
        </button>
      </form>
      <p className="hint">
        Уже есть аккаунт? <Link to="/login">Войти</Link>
      </p>
    </section>
  );
}
