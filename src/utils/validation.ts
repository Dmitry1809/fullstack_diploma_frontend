import type { RegisterPayload } from '../types';

export type RegisterErrors = Partial<Record<keyof RegisterPayload, string>>;

const USERNAME_RE = /^[A-Za-z][A-Za-z0-9]{3,19}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const HAS_UPPER_RE = /[A-Z]/;
const HAS_DIGIT_RE = /\d/;
const HAS_SPECIAL_RE = /[^A-Za-z0-9\s]/;

export function validateRegister(values: RegisterPayload): RegisterErrors {
  const errors: RegisterErrors = {};
  const username = values.username.trim();
  const fullName = values.full_name.trim();
  const email = values.email.trim();
  const password = values.password;

  if (!USERNAME_RE.test(username)) {
    errors.username =
      'Логин должен начинаться с латинской буквы, содержать только латинские буквы и цифры и быть длиной от 4 до 20 символов.';
  }

  if (!fullName) {
    errors.full_name = 'Укажите полное имя.';
  }

  if (!EMAIL_RE.test(email)) {
    errors.email = 'Введите корректный адрес электронной почты (например, user@example.com).';
  }

  const passwordIssues: string[] = [];
  if (password.length < 6) {
    passwordIssues.push('не менее 6 символов');
  }
  if (!HAS_UPPER_RE.test(password)) {
    passwordIssues.push('минимум одну заглавную латинскую букву');
  }
  if (!HAS_DIGIT_RE.test(password)) {
    passwordIssues.push('минимум одну цифру');
  }
  if (!HAS_SPECIAL_RE.test(password)) {
    passwordIssues.push('минимум один специальный символ');
  }

  if (passwordIssues.length > 0) {
    errors.password = `Пароль должен содержать: ${passwordIssues.join(', ')}.`;
  }

  return errors;
}

export function formatBytes(bytes: number): string {
  if (bytes <= 0) return '0 Б';
  const units = ['Б', 'КБ', 'МБ', 'ГБ', 'ТБ'];
  const index = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  const value = bytes / 1024 ** index;
  return `${value.toFixed(index === 0 ? 0 : 1)} ${units[index]}`;
}

export function formatDate(value: string | null): string {
  if (!value) return 'Не скачивался';
  return new Date(value).toLocaleString('ru-RU');
}
