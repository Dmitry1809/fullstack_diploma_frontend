# My Cloud — Frontend

Клиентская часть дипломного проекта **My Cloud** (облачное хранилище файлов)

## Развёрнутый стенд

- **Адрес приложения:** `http://<ВАШ_IP_ИЛИ_ДОМЕН>/`
- **Учётная запись администратора по умолчанию:**
  - **Логин:** `admin`
  - **Пароль:** `Admin1!`

## Связанные репозитории

- **Frontend:** `https://github.com<ВАШ_ЛОГИН>/fullstack_diploma_frontend`
- **Backend:** `https://github.com<ВАШ_ЛОГИН>/fullstack_diploma_backend`


## Требования

- Node.js 18+ и npm
- Запущенный сервер из репозитория `fullstack_diploma_backend`

## Установка и сборка для единого сервера Django

```bash
git clone https://github.com<ВАШ_ЛОГИН>/fullstack_diploma_frontend.git frontend
cd frontend
npm ci
npm run build
```

После `npm run build` в корне проекта создаётся каталог `dist`. Путь к нему задаётся в переменной окружения `MYCLOUD_FRONTEND_DIST` (по умолчанию `../frontend/dist` относительно каталога `backend`). После сборки интерфейс и REST API обслуживаются единым сервером Django.

## Запуск в режиме разработки (Vite)

Для локальной отладки фронтенда отдельно от сборки в `vite.config.ts` настроен прокси запросов `/api` на `http://127.0.0.1:8000`:

```bash
npm install
npm run dev
```

Приложение откроется по адресу `http://127.0.0.1:5173`.

