# CLAUDE.md — Интернет-магазин автозапчастей

> Это главный файл инструкций проекта. Claude Code читает его автоматически при запуске в корне проекта.

---

## Описание проекта

Интернет-магазин автозапчастей с подбором деталей по автомобилю, интеграцией с поставщиками через API/прайс-листы, корзиной, оплатой и админ-панелью.

Целевая аудитория: автовладельцы и мастерские в РФ.

---

## Технический стек

| Слой | Технология | Версия |
|------|-----------|--------|
| Фреймворк | Next.js (App Router) | 15.x |
| Язык | TypeScript | 5.x |
| UI | shadcn/ui + Tailwind CSS | latest |
| ORM | Prisma | 6.x |
| БД | PostgreSQL | 16 |
| Кэш / очереди | Redis | 7.x |
| Очереди задач | BullMQ | latest |
| Поиск | Meilisearch | 1.x |
| Аутентификация | NextAuth.js (Auth.js) v5 | latest |
| Оплата | ЮKassa | API v3 |
| Email | React Email + Resend | latest |
| Хранение файлов | S3-совместимое (Yandex Object Storage) | — |
| Контейнеризация | Docker + Docker Compose | latest |
| Веб-сервер | Nginx | latest |
| Менеджер пакетов | pnpm | latest |

---

## Структура проекта

```
avto-shop/
├── CLAUDE.md                    # Этот файл
├── docker-compose.yml           # PostgreSQL, Redis, Meilisearch
├── .env.local                   # Переменные окружения (локально)
├── .env.production              # Переменные окружения (продакшн)
├── prisma/
│   ├── schema.prisma            # Схема базы данных
│   ├── seed.ts                  # Тестовые данные
│   └── migrations/              # Миграции
├── src/
│   ├── app/                     # Next.js App Router
│   │   ├── (shop)/              # Публичная часть магазина
│   │   │   ├── page.tsx         # Главная страница
│   │   │   ├── catalog/         # Каталог
│   │   │   │   ├── page.tsx     # Список товаров
│   │   │   │   └── [slug]/
│   │   │   │       └── page.tsx # Карточка товара
│   │   │   ├── search/          # Результаты поиска
│   │   │   ├── cart/            # Корзина
│   │   │   ├── checkout/        # Оформление заказа
│   │   │   └── vehicle-select/  # Подбор по автомобилю
│   │   ├── (account)/           # Личный кабинет
│   │   │   ├── profile/         # Профиль
│   │   │   ├── orders/          # Мои заказы
│   │   │   └── garage/          # Мои автомобили
│   │   ├── (admin)/             # Админ-панель
│   │   │   ├── dashboard/       # Обзорная панель
│   │   │   ├── products/        # Управление товарами
│   │   │   ├── orders/          # Управление заказами
│   │   │   ├── suppliers/       # Управление поставщиками
│   │   │   ├── categories/      # Управление категориями
│   │   │   ├── vehicles/        # Справочник автомобилей
│   │   │   └── users/           # Управление пользователями
│   │   ├── api/                 # API Routes
│   │   │   ├── auth/            # NextAuth endpoints
│   │   │   ├── products/        # CRUD товаров
│   │   │   ├── search/          # Поиск через Meilisearch
│   │   │   ├── cart/            # Операции с корзиной
│   │   │   ├── orders/          # Операции с заказами
│   │   │   ├── suppliers/       # Запросы к поставщикам
│   │   │   ├── vehicles/        # Подбор по автомобилю
│   │   │   └── webhooks/
│   │   │       └── yookassa/    # Webhook оплаты
│   │   └── layout.tsx           # Корневой layout
│   ├── components/
│   │   ├── ui/                  # shadcn/ui компоненты
│   │   ├── layout/              # Header, Footer, Sidebar
│   │   ├── catalog/             # CatalogFilters, ProductCard, ProductGrid
│   │   ├── cart/                # CartItem, CartSummary
│   │   ├── search/              # SearchBar, SearchResults, Autocomplete
│   │   ├── vehicle/             # VehicleSelector (каскадные селекты)
│   │   └── admin/               # Компоненты админки
│   ├── lib/
│   │   ├── prisma.ts            # Singleton Prisma Client
│   │   ├── redis.ts             # Redis-подключение
│   │   ├── meilisearch.ts       # Meilisearch-клиент
│   │   ├── auth.ts              # Конфигурация NextAuth
│   │   ├── yookassa.ts          # Клиент ЮKassa
│   │   ├── s3.ts                # S3-клиент для загрузки файлов
│   │   ├── validators/          # Zod-схемы валидации
│   │   │   ├── product.ts
│   │   │   ├── order.ts
│   │   │   ├── user.ts
│   │   │   └── vehicle.ts
│   │   └── utils.ts             # Хелперы (форматирование цен, slug и т.д.)
│   ├── services/
│   │   ├── product.service.ts   # Бизнес-логика товаров
│   │   ├── order.service.ts     # Бизнес-логика заказов
│   │   ├── cart.service.ts      # Бизнес-логика корзины
│   │   ├── search.service.ts    # Индексация и поиск
│   │   ├── vehicle.service.ts   # Подбор по автомобилю
│   │   └── supplier/
│   │       ├── base.adapter.ts  # Абстрактный адаптер поставщика
│   │       ├── supplier1.adapter.ts  # Реализация для поставщика 1
│   │       ├── supplier2.adapter.ts  # Реализация для поставщика 2
│   │       └── sync.service.ts  # Синхронизация каталога
│   ├── workers/
│   │   ├── price-sync.worker.ts     # Фоновое обновление цен
│   │   ├── catalog-import.worker.ts # Импорт каталога поставщика
│   │   └── queue.ts                 # Настройка BullMQ
│   ├── hooks/                   # React-хуки
│   │   ├── useCart.ts
│   │   ├── useSearch.ts
│   │   └── useVehicleSelect.ts
│   ├── types/
│   │   ├── product.ts
│   │   ├── order.ts
│   │   ├── supplier.ts
│   │   └── vehicle.ts
│   └── emails/                  # Шаблоны React Email
│       ├── order-confirmation.tsx
│       ├── order-status.tsx
│       └── password-reset.tsx
├── public/
│   ├── images/
│   └── icons/
├── scripts/
│   ├── seed-vehicles.ts         # Загрузка справочника авто
│   └── sync-suppliers.ts        # Ручной запуск синхронизации
├── next.config.ts
├── tailwind.config.ts
├── tsconfig.json
├── package.json
└── pnpm-lock.yaml
```

---

## Схема базы данных (Prisma)

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

// ==================== ПОЛЬЗОВАТЕЛИ ====================

model User {
  id            String    @id @default(cuid())
  email         String    @unique
  phone         String?
  passwordHash  String
  name          String?
  role          UserRole  @default(USER)
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt

  cart          Cart?
  orders        Order[]
  garageVehicles UserVehicle[]
  accounts      Account[]
  sessions      Session[]
}

enum UserRole {
  USER
  ADMIN
}

// NextAuth модели
model Account {
  id                String  @id @default(cuid())
  userId            String
  type              String
  provider          String
  providerAccountId String
  refresh_token     String?
  access_token      String?
  expires_at        Int?
  token_type        String?
  scope             String?
  id_token          String?
  session_state     String?

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@unique([provider, providerAccountId])
}

model Session {
  id           String   @id @default(cuid())
  sessionToken String   @unique
  userId       String
  expires      DateTime
  user         User     @relation(fields: [userId], references: [id], onDelete: Cascade)
}

model VerificationToken {
  identifier String
  token      String   @unique
  expires    DateTime

  @@unique([identifier, token])
}

// ==================== АВТОМОБИЛИ ====================

model VehicleMake {
  id     String         @id @default(cuid())
  name   String         @unique        // "Toyota", "BMW"
  slug   String         @unique
  models VehicleModel[]
}

model VehicleModel {
  id      String              @id @default(cuid())
  name    String                         // "Camry", "X5"
  slug    String
  makeId  String
  make    VehicleMake         @relation(fields: [makeId], references: [id])
  years   VehicleYear[]

  @@unique([makeId, slug])
}

model VehicleYear {
  id              String            @id @default(cuid())
  year            Int
  modelId         String
  model           VehicleModel      @relation(fields: [modelId], references: [id])
  modifications   VehicleModification[]

  @@unique([modelId, year])
}

model VehicleModification {
  id          String   @id @default(cuid())
  name        String              // "2.5L 4-цил., АКПП"
  engine      String?             // "2AR-FE"
  yearId      String
  year        VehicleYear @relation(fields: [yearId], references: [id])
  products    ProductVehicle[]

  @@unique([yearId, name])
}

// Гараж пользователя — сохранённые автомобили
model UserVehicle {
  id              String   @id @default(cuid())
  userId          String
  modificationId  String
  nickname        String?            // "Моя Камри"
  user            User               @relation(fields: [userId], references: [id], onDelete: Cascade)
  modification    VehicleModification @relation(fields: [modificationId], references: [id])
  createdAt       DateTime @default(now())
}

// ==================== КАТАЛОГ ====================

model Category {
  id        String     @id @default(cuid())
  name      String
  slug      String     @unique
  parentId  String?
  parent    Category?  @relation("CategoryTree", fields: [parentId], references: [id])
  children  Category[] @relation("CategoryTree")
  products  Product[]
  sortOrder Int        @default(0)
}

model Product {
  id           String   @id @default(cuid())
  name         String
  slug         String   @unique
  description  String?
  oemNumber    String                    // Оригинальный номер детали
  crossNumbers String[]                  // Кросс-номера (аналоги)
  brand        String?                   // Бренд производителя
  weight       Float?                    // Вес в кг
  images       String[]                  // Массив URL-ов изображений
  categoryId   String
  category     Category @relation(fields: [categoryId], references: [id])
  isActive     Boolean  @default(true)
  createdAt    DateTime @default(now())
  updatedAt    DateTime @updatedAt

  vehicles     ProductVehicle[]
  offers       SupplierOffer[]
  cartItems    CartItem[]
  orderItems   OrderItem[]

  @@index([oemNumber])
  @@index([categoryId])
  @@index([brand])
}

// Связь "деталь ↔ автомобиль"
model ProductVehicle {
  id              String   @id @default(cuid())
  productId       String
  modificationId  String
  product         Product             @relation(fields: [productId], references: [id], onDelete: Cascade)
  modification    VehicleModification @relation(fields: [modificationId], references: [id])

  @@unique([productId, modificationId])
}

// ==================== ПОСТАВЩИКИ ====================

model Supplier {
  id          String   @id @default(cuid())
  name        String
  code        String   @unique        // Внутренний код
  apiType     SupplierApiType
  apiUrl      String?
  apiKey      String?
  isActive    Boolean  @default(true)
  settings    Json?                    // Доп. настройки (формат, лимиты и т.д.)
  lastSyncAt  DateTime?
  createdAt   DateTime @default(now())

  offers      SupplierOffer[]
}

enum SupplierApiType {
  REST_API
  SOAP_API
  CSV_IMPORT
  EXCEL_IMPORT
}

model SupplierOffer {
  id            String   @id @default(cuid())
  productId     String
  supplierId    String
  price         Float                  // Цена закупки
  retailPrice   Float                  // Цена для покупателя (с наценкой)
  quantity      Int                    // Количество в наличии
  deliveryDays  Int      @default(0)   // Срок поставки в днях
  warehouse     String?                // Склад
  updatedAt     DateTime @updatedAt

  product       Product  @relation(fields: [productId], references: [id], onDelete: Cascade)
  supplier      Supplier @relation(fields: [supplierId], references: [id])

  @@unique([productId, supplierId, warehouse])
  @@index([productId])
  @@index([supplierId])
  @@index([price])
}

// ==================== КОРЗИНА ====================

model Cart {
  id        String     @id @default(cuid())
  userId    String     @unique
  user      User       @relation(fields: [userId], references: [id], onDelete: Cascade)
  items     CartItem[]
  updatedAt DateTime   @updatedAt
}

model CartItem {
  id         String  @id @default(cuid())
  cartId     String
  productId  String
  quantity   Int     @default(1)
  supplierId String?               // Выбранный поставщик (по лучшей цене)

  cart       Cart    @relation(fields: [cartId], references: [id], onDelete: Cascade)
  product    Product @relation(fields: [productId], references: [id])

  @@unique([cartId, productId, supplierId])
}

// ==================== ЗАКАЗЫ ====================

model Order {
  id              String      @id @default(cuid())
  orderNumber     String      @unique      // Номер заказа (человекочитаемый)
  userId          String
  user            User        @relation(fields: [userId], references: [id])
  status          OrderStatus @default(NEW)
  totalAmount     Float
  deliveryMethod  DeliveryMethod
  deliveryAddress String?
  deliveryCost    Float       @default(0)
  trackingNumber  String?
  customerName    String
  customerPhone   String
  customerEmail   String
  comment         String?
  paymentId       String?                    // ID платежа в ЮKassa
  paymentStatus   PaymentStatus @default(PENDING)
  createdAt       DateTime    @default(now())
  updatedAt       DateTime    @updatedAt

  items           OrderItem[]
}

model OrderItem {
  id         String  @id @default(cuid())
  orderId    String
  productId  String
  name       String                 // Название на момент заказа
  oemNumber  String                 // OEM на момент заказа
  price      Float                  // Цена на момент заказа
  quantity   Int
  supplierId String?

  order      Order   @relation(fields: [orderId], references: [id], onDelete: Cascade)
  product    Product @relation(fields: [productId], references: [id])
}

enum OrderStatus {
  NEW
  CONFIRMED
  PROCESSING
  SHIPPED
  DELIVERED
  CANCELLED
  REFUNDED
}

enum DeliveryMethod {
  PICKUP
  COURIER
  TRANSPORT_COMPANY
}

enum PaymentStatus {
  PENDING
  PAID
  FAILED
  REFUNDED
}

// ==================== НАЦЕНКИ ====================

model Markup {
  id         String     @id @default(cuid())
  type       MarkupType
  targetId   String?                 // ID категории или поставщика (null = глобальная)
  percent    Float                   // Процент наценки
  isActive   Boolean    @default(true)
}

enum MarkupType {
  GLOBAL
  CATEGORY
  SUPPLIER
}
```

---

## Переменные окружения (.env.local)

```env
# База данных
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/avto_shop"

# Redis
REDIS_URL="redis://localhost:6379"

# Meilisearch
MEILISEARCH_HOST="http://localhost:7700"
MEILISEARCH_API_KEY="masterKey"

# NextAuth
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your-secret-key-here"

# ЮKassa
YOOKASSA_SHOP_ID="your-shop-id"
YOOKASSA_SECRET_KEY="your-secret-key"
YOOKASSA_WEBHOOK_URL="https://your-domain.ru/api/webhooks/yookassa"

# S3
S3_ENDPOINT="https://storage.yandexcloud.net"
S3_BUCKET="avto-shop-images"
S3_ACCESS_KEY="your-access-key"
S3_SECRET_KEY="your-secret-key"
S3_REGION="ru-central1"

# Email (Resend)
RESEND_API_KEY="re_your-api-key"
EMAIL_FROM="noreply@your-domain.ru"

# Приложение
NEXT_PUBLIC_APP_URL="http://localhost:3000"
NEXT_PUBLIC_APP_NAME="АвтоДетали"
```

---

## Docker Compose

```yaml
version: "3.8"
services:
  postgres:
    image: postgres:16-alpine
    environment:
      POSTGRES_DB: avto_shop
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: postgres
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data

  redis:
    image: redis:7-alpine
    ports:
      - "6379:6379"
    volumes:
      - redis_data:/data

  meilisearch:
    image: getmeili/meilisearch:v1.11
    environment:
      MEILI_MASTER_KEY: masterKey
      MEILI_ENV: development
    ports:
      - "7700:7700"
    volumes:
      - meilisearch_data:/meili_data

volumes:
  postgres_data:
  redis_data:
  meilisearch_data:
```

---

## Правила и соглашения при разработке

### Общие

- Весь код на TypeScript, strict mode
- Используй pnpm как менеджер пакетов
- Не используй `any` — всегда описывай типы
- Используй Zod для валидации всех входных данных (API, формы)
- Все цены хранятся и передаются в копейках (целые числа), отображаются в рублях
- Даты хранятся в UTC, отображаются в часовом поясе пользователя

### Next.js

- Используй App Router (не Pages Router)
- Серверные компоненты по умолчанию, "use client" только когда нужна интерактивность
- Используй Server Actions для мутаций (создание заказа, обновление корзины)
- Metadata API для SEO на каждой странице
- Используй next/image для всех изображений
- Streaming + Suspense для тяжёлых страниц (каталог)

### Стилизация

- Tailwind CSS для стилей
- shadcn/ui для базовых компонентов (Button, Input, Select, Dialog, Table, Card, etc.)
- Не пиши кастомный CSS без крайней необходимости
- Мобильная адаптивность обязательна (mobile-first)

### API

- RESTful API Routes в /api
- Все ответы в формате: `{ success: boolean, data?: T, error?: string }`
- HTTP-коды: 200 (ok), 201 (created), 400 (bad request), 401 (unauthorized), 403 (forbidden), 404 (not found), 500 (server error)
- Пагинация: `?page=1&limit=20`, ответ включает `{ items, total, page, totalPages }`

### База данных

- Prisma для всех запросов к БД
- Не используй raw SQL без крайней необходимости
- Создавай миграции через `pnpm prisma migrate dev --name описание`
- Seed через `pnpm prisma db seed`

### Git

- Conventional commits: `feat:`, `fix:`, `refactor:`, `chore:`, `docs:`
- Ветки: `main`, `dev`, `feature/название`, `fix/название`

---

## Ключевая бизнес-логика

### Подбор по автомобилю

Каскадный выбор: Марка → Модель → Год → Модификация.
После выбора модификации — показать все совместимые детали через таблицу `ProductVehicle`.

### Поиск

Пользователь может искать по:
1. OEM-номеру (точное совпадение или кросс-номера)
2. Названию детали (полнотекстовый через Meilisearch)
3. Бренду

Meilisearch индексирует поля: `name`, `oemNumber`, `crossNumbers`, `brand`, `category.name`.
Фасеты для фильтрации: `categoryId`, `brand`, `priceRange`.

### Цены и наценки

1. Поставщик даёт закупочную цену (`price`)
2. Наценка применяется по приоритету: товарная > категорийная > поставщиковая > глобальная
3. Результат записывается в `retailPrice`
4. Покупатель видит только `retailPrice`
5. Если на товар несколько офферов — показывать все, сортировка по цене

### Корзина

- Авторизованный пользователь: корзина в БД
- Гость: корзина в localStorage
- При логине: объединить корзины (localStorage → БД)
- В корзине хранится productId + supplierId (конкретный оффер)

### Заказ

1. Пользователь оформляет заказ из корзины
2. Генерируется номер заказа (формат: `AZ-YYYYMMDD-XXXX`)
3. Создаётся платёж в ЮKassa
4. Пользователь перенаправляется на оплату
5. Webhook от ЮKassa обновляет статус оплаты
6. При успешной оплате: статус заказа → CONFIRMED, уведомление на email + Telegram админу

### Синхронизация с поставщиками

- BullMQ cron: каждые 15 минут обновлять цены и наличие по API
- BullMQ cron: раз в сутки полный импорт каталога (новые товары, удалённые позиции)
- Каждый поставщик реализует интерфейс `SupplierAdapter`:

```typescript
interface SupplierAdapter {
  fetchProducts(): Promise<SupplierProduct[]>;
  fetchPrices(oemNumbers: string[]): Promise<SupplierPrice[]>;
  fetchAvailability(oemNumbers: string[]): Promise<SupplierAvailability[]>;
  searchByOem(oem: string): Promise<SupplierSearchResult[]>;
}
```

- Результаты кэшируются в Redis (TTL: 10 мин для цен, 1 час для каталога)

---

## Порядок разработки

Работай в этом порядке, каждый шаг — отдельный коммит или группа коммитов:

### Этап 1: Инициализация
1. Создать Next.js проект: `pnpm create next-app . --typescript --tailwind --app --src-dir`
2. Настроить Docker Compose (postgres, redis, meilisearch)
3. Установить зависимости: `prisma`, `@prisma/client`, `bullmq`, `ioredis`, `meilisearch`, `zod`
4. Настроить shadcn/ui: `pnpm dlx shadcn@latest init`
5. Применить схему Prisma, создать первую миграцию
6. Написать seed-скрипт для справочника автомобилей и тестовых товаров

### Этап 2: Аутентификация
7. Настроить NextAuth.js v5 (credentials provider: email + пароль)
8. Страницы: регистрация, вход, восстановление пароля
9. Middleware для защиты роутов `/account/*` и `/admin/*`

### Этап 3: Каталог (бэкенд)
10. API: CRUD категорий (дерево)
11. API: CRUD товаров с фильтрацией и пагинацией
12. API: подбор по автомобилю (каскадные запросы)
13. Индексация товаров в Meilisearch
14. API: поиск через Meilisearch

### Этап 4: Каталог (фронтенд)
15. Layout: Header (лого, поиск, корзина, вход) + Footer
16. Главная страница: поиск, категории, подбор по авто
17. Компонент VehicleSelector (каскадные селекты)
18. Страница каталога: фильтры + сетка товаров + пагинация
19. Карточка товара: фото, описание, OEM, совместимость, офферы
20. Поисковая строка с автокомплитом

### Этап 5: Корзина и заказ
21. API: добавление/удаление/обновление корзины
22. Хук useCart (работа с БД и localStorage)
23. Страница корзины
24. Страница оформления заказа (форма + выбор доставки)
25. Генерация номера заказа, создание в БД

### Этап 6: Оплата
26. Интеграция ЮKassa: создание платежа, редирект
27. Webhook для получения статуса
28. Страницы успеха/ошибки оплаты

### Этап 7: Поставщики
29. Абстрактный SupplierAdapter
30. Адаптер для первого поставщика
31. BullMQ-воркер для синхронизации цен
32. Кэширование результатов в Redis

### Этап 8: Личный кабинет
33. Страница профиля
34. «Мой гараж» — сохранение автомобилей
35. История заказов

### Этап 9: Админ-панель
36. Dashboard: статистика (заказы, выручка, популярные товары)
37. CRUD товаров с загрузкой изображений
38. Управление заказами (смена статуса)
39. Управление поставщиками (вкл/выкл, статус синхронизации)
40. Настройка наценок

### Этап 10: Уведомления и SEO
41. Email-шаблоны (React Email): подтверждение заказа, смена статуса
42. Отправка email через Resend
43. Telegram-уведомление админу о новом заказе
44. SEO: метатеги, JSON-LD, sitemap.xml, robots.txt

### Этап 11: Деплой
45. Dockerfile (multi-stage build)
46. Docker Compose для production
47. Nginx конфигурация (SSL, проксирование)
48. CI/CD через GitHub Actions
49. Бэкапы PostgreSQL по cron

---

## Команды для разработки

```bash
# Запуск контейнеров
docker compose up -d

# Запуск приложения в dev-режиме
pnpm dev

# Prisma
pnpm prisma migrate dev --name init
pnpm prisma generate
pnpm prisma db seed
pnpm prisma studio         # GUI для БД

# Добавление shadcn/ui компонентов
pnpm dlx shadcn@latest add button input card dialog table select

# Сборка
pnpm build
pnpm start
```

---

## Критерии готовности (MVP)

- [ ] Пользователь может найти деталь по OEM-номеру или через подбор по авто
- [ ] Пользователь может добавить деталь в корзину и оформить заказ
- [ ] Оплата через ЮKassa работает (тестовый режим)
- [ ] Админ видит заказы и может менять статус
- [ ] Хотя бы один поставщик подключен и цены обновляются автоматически
- [ ] SEO: страницы товаров индексируются поисковиками
- [ ] Мобильная версия работает корректно
