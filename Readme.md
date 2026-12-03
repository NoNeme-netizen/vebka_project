# Манчкин-пикер

Веб-приложение для выбора версии настольной игры «Манчкин» под состав и настроение компании.

## Возможности

- **Главная страница (`/`)** — обзор сервиса, случайная подборка версий и быстрый переход к каталогу и колесу выбора;
- **Каталог версий (`/catalog`)** — фильтрация версий игры по тематике, сложности и длительности партии;
- **Карточка версии (`/catalog/:slug`)** — обложка коробки, характеристики, комплектация, отзывы с рейтингом и добавление в коллекцию;
- **Слепой пикер (`/picker`)** — интерактивное колесо случайного выбора версии со звуковым сопровождением (вращение и выпадение результата) и карточкой победителя (доступен авторизованным пользователям);
- **Моя коллекция (`/collection`)** — учёт собственных коробок и списка желаемого со статусами, личными оценками и заметками (только после входа);
- **Друзья (`/friends`)** — список друзей, входящие/исходящие заявки, статусы готовности к игре и приглашение по ссылке (только после входа);
- **Авторизация (`/login`, `/signup`, `/logout`)** — регистрация, вход и выход; пароли хэшируются на сервере (`SHA-256` с солью), сессия хранится в подписанной `httpOnly`-cookie `mp_session`.

Оформление выполнено в стилистике «карточного нео-брутализма»: крафт-бумага, жёлтый акцент, чёрные контуры с жёсткими тенями и лёгкий наклон карточек.

## Стек

- **React 19 + React Router 8** (`framework mode`, SSR) — интерфейс, серверные `loader`/`action` и маршрутизация;
- **TypeScript 5** — статическая типизация;
- **Tailwind CSS v4** — стилизация и дизайн-токены (`@theme` в `app/app.css`);
- **Vite 8** — сборка клиентского и серверного бандлов;
- **Supabase (PostgreSQL)** — облачная база данных;
- **Node.js 24, Docker, Nginx** — контейнерная сборка и production-окружение.

## Локальный запуск

1. Установите зависимости:

```bash
npm install
```

2. Создайте файл `.env` на основе `.env.example` и укажите параметры подключения к Supabase (`SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`; при необходимости также `SESSION_SECRET`). Без переменных `.env` приложение автоматически запустится на локальном резерве данных из `app/data/`.

3. Запустите проект:

```bash
npm run dev        # режим разработки
npm run typecheck  # генерация типов маршрутов и проверка TypeScript
npm run build      # production-сборка в папку build/
npm start          # запуск собранного SSR-сервера (порт 3000)
```

## Структура проекта

```text
app/
  assets/boxes/          изображения коробок версий в формате WebP
  components/            общие компоненты (Header, Footer, GameCard, PrivateGate, ui/Button)
  data/                  локальный резерв данных и справочники (boxes, games, people, statuses)
  hooks/                 кастомные хуки (usePicker — вращение колеса и звуки пикера)
  routes/                страницы и обработчики маршрутов (home, catalog, game, picker, collection, friends, login, signup, logout)
  types/                 TypeScript-интерфейсы сущностей
  auth.server.ts         сессии, регистрация и проверка учётных данных
  db.server.ts           серверная загрузка и сохранение данных (Supabase + fallback)
  supabase.server.ts     инициализация клиента Supabase
db/
  supabase_schema.sql    DDL-схема PostgreSQL, RLS-политики и каталог для Supabase
  user_demo_data.sql     демонстрационные данные пользователей
  user_demo_data_v2.sql  обновлённые демонстрационные данные коллекции и друзей
public/
  sounds/                аудиофайлы колеса Слепого пикера (wheel-spin.mp3, wheel-result.mp3)
  favicon.ico
  robots.txt
  sitemap.xml
docs/
  audit/                 отчёт и скриншоты аудита Lighthouse / Core Web Vitals
.github/workflows/
  build.yml              CI: проверка типов и публикация Docker-образа в GHCR
```

## База данных

Основное хранилище — облачная база **Supabase (PostgreSQL)**. Схема состоит из 8 таблиц (`users`, `game_versions`, `tags`, `version_tags`, `reviews`, `collection_items`, `friendships`, `game_invitations`), описанных в `db/supabase_schema.sql`. Для публичного каталога настроены политики RLS на чтение (`SELECT`), а серверные операции выполняются через ключ `SUPABASE_SERVICE_ROLE_KEY`.

При отсутствии переменных окружения или недоступности облака приложение автоматически переключается на локальный резерв `app/data/` (и `db/users.json` для локальной авторизации), сохраняя работоспособность без доступа к сети.

## CI/CD и деплой

- **GitHub Actions (`.github/workflows/build.yml`):** на каждый `push` и `pull_request` выполняет `npm ci` и `npm run typecheck`, а при `push` в ветку `main` собирает Docker-образ на базе `node:24-alpine` и публикует его в GitHub Container Registry (`ghcr.io/noneme-netizen/vebka_64-66:latest`).
- **Production-развёртывание:** конфигурация Docker Compose, Nginx (reverse proxy + статика) и HTTPS (`mkcert`) вынесена в отдельный репозиторий [vebka_64-66-deploy](https://github.com/NoNeme-netizen/vebka_64-66-deploy).

## Аудит производительности и SEO

Материалы аудита Core Web Vitals (`LCP`, `FCP`, `CLS`) и поисковой оптимизации собраны в [`docs/audit/README.md`](docs/audit/README.md). В рамках оптимизации изображения коробок переведены в локальный `.webp`, настроены метатеги страниц, `public/sitemap.xml` и `public/robots.txt` (служебные страницы входа, коллекции, друзей и пикера закрыты от индексации).


