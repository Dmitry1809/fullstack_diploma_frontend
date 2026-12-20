# My Cloud — Frontend

Клиентская часть дипломного проекта **My Cloud** (облачное хранилище файлов)

## Установка и сборка для единого сервера Django

```bash
git clone <URL_РЕПОЗИТОРИЯ_FRONTEND> frontend
cd frontend
npm install
npm run build
```

После `npm run build` в корне появится каталог `dist`. Укажите путь к нему в переменной окружения `MYCLOUD_FRONTEND_DIST` (или в `mycloud/config.py`) репозитория `backend` — по умолчанию Django ищет сборку по пути `../frontend/dist` относительно папки `backend`. После этого интерфейс и API будут работать на едином адресе `http://127.0.0.1:8000`.

## Запуск в режиме разработки (Vite)

При необходимости фронтенд можно запустить отдельно — в `vite.config.ts` настроен прокси запросов `/api` на `http://127.0.0.1:8000`:

```bash
npm run dev
```

Приложение откроется на `http://127.0.0.1:5173`.


