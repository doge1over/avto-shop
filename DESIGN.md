# DESIGN.md — Дизайн-система интернет-магазина автозапчастей

> Стиль вдохновлён структурой ФОРСАВТО, адаптирован под собственный бренд.
> Две темы: светлая (по умолчанию) и тёмная. Основной акцент — красный.

---

## Концепция

**Направление**: Automotive Professional — чистый, функциональный дизайн для быстрого поиска и покупки запчастей.
Вдохновение: структура ФОРСАВТО (навигация, каталоги по маркам, VIN-запрос, популярные товары), стилистика — собственная, в красных тонах.

**Ключевые принципы**:
- Быстрый доступ к поиску — строка поиска всегда на виду
- Каталоги по маркам — аккордеон-табы (оригинальные / неоригинальные)
- VIN-запрос — форма на главной для подбора менеджером
- Карточки товаров — компактные, с ценой и кнопкой "В корзину"
- Доверие — блок преимуществ, контакты, карта

---

## Цветовая палитра

### Светлая тема (по умолчанию)

```css
:root, [data-theme="light"] {
  --color-bg: #FFFFFF;
  --color-bg-secondary: #F5F5F5;
  --color-bg-tertiary: #EEEEEE;
  --color-surface: #FFFFFF;

  --color-text-primary: #1A1A1A;
  --color-text-secondary: #5C5C5C;
  --color-text-muted: #9E9E9E;

  --color-accent: #C62828;
  --color-accent-hover: #D32F2F;
  --color-accent-light: #FFEBEE;
  --color-accent-subtle: rgba(198, 40, 40, 0.08);

  --color-header-bg: #2B2B2B;
  --color-header-text: #FFFFFF;
  --color-header-accent: #EF5350;

  --color-success: #2E7D32;
  --color-success-bg: #E8F5E9;
  --color-warning: #E65100;
  --color-warning-bg: #FFF3E0;
  --color-danger: #C62828;
  --color-danger-bg: #FFEBEE;
  --color-info: #1565C0;
  --color-info-bg: #E3F2FD;

  --color-border: #E0E0E0;
  --color-border-hover: #BDBDBD;
  --color-divider: #F0F0F0;

  --shadow-sm: 0 1px 3px rgba(0, 0, 0, 0.08);
  --shadow-md: 0 2px 8px rgba(0, 0, 0, 0.12);
  --shadow-lg: 0 4px 16px rgba(0, 0, 0, 0.16);
  --shadow-card-hover: 0 4px 12px rgba(198, 40, 40, 0.15);
}
```

### Тёмная тема

```css
[data-theme="dark"] {
  --color-bg: #121212;
  --color-bg-secondary: #1E1E1E;
  --color-bg-tertiary: #2A2A2A;
  --color-surface: #1E1E1E;

  --color-text-primary: #F0F0F0;
  --color-text-secondary: #A0A0A0;
  --color-text-muted: #666666;

  --color-accent: #EF5350;
  --color-accent-hover: #F44336;
  --color-accent-light: rgba(239, 83, 80, 0.15);
  --color-accent-subtle: rgba(239, 83, 80, 0.08);

  --color-header-bg: #0A0A0A;
  --color-header-text: #F0F0F0;
  --color-header-accent: #EF5350;

  --color-success: #66BB6A;
  --color-success-bg: rgba(102, 187, 106, 0.12);
  --color-warning: #FFA726;
  --color-warning-bg: rgba(255, 167, 38, 0.12);
  --color-danger: #EF5350;
  --color-danger-bg: rgba(239, 83, 80, 0.12);
  --color-info: #42A5F5;
  --color-info-bg: rgba(66, 165, 245, 0.12);

  --color-border: #333333;
  --color-border-hover: #444444;
  --color-divider: #2A2A2A;

  --shadow-sm: 0 1px 3px rgba(0, 0, 0, 0.3);
  --shadow-md: 0 2px 8px rgba(0, 0, 0, 0.4);
  --shadow-lg: 0 4px 16px rgba(0, 0, 0, 0.5);
  --shadow-card-hover: 0 4px 12px rgba(239, 83, 80, 0.2);
}
```

---

## Типографика

```typescript
import { Inter, JetBrains_Mono } from 'next/font/google';

const inter = Inter({
  subsets: ['latin', 'cyrillic'],
  variable: '--font-sans',
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin', 'cyrillic'],
  variable: '--font-mono',
});
```

### Размеры

```css
.text-h1        { font-size: 1.75rem; font-weight: 700; line-height: 1.3; }
.text-h2        { font-size: 1.375rem; font-weight: 600; line-height: 1.3; }
.text-h3        { font-size: 1.125rem; font-weight: 600; line-height: 1.4; }
.text-body      { font-size: 0.938rem; font-weight: 400; line-height: 1.6; }
.text-small     { font-size: 0.813rem; font-weight: 400; line-height: 1.5; }
.text-xs        { font-size: 0.75rem; font-weight: 400; line-height: 1.4; }
.text-oem       { font-family: var(--font-mono); font-size: 0.875rem; letter-spacing: 0.03em; }
.text-price     { font-size: 1.25rem; font-weight: 700; }
```

---

## Скругления

```css
:root {
  --radius-sm: 4px;
  --radius-md: 8px;
  --radius-lg: 12px;
  --radius-full: 9999px;
}
```

---

## Структура главной страницы (по образцу ФОРСАВТО)

### Header — три уровня

```
1-й (тонкий):    bg: header-bg | [Адрес ▾] [Email] [Телефоны] | [Войти] [Регистрация] [☀/🌙]
2-й (основной):  bg: surface   | [Логотип] [== Поиск ==] [Телефон] [🛒 Корзина]
3-й (навигация): bg: accent    | [≡ Каталоги ▾] [Оплата] [Доставка] [Контакты] [Новости]
```

### Блоки главной (сверху вниз)

1. Каталоги марок — аккордеон-табы (Оригинальные / Неоригинальные / USA / Мото / ТО)
2. Баннер-ссылка (промо)
3. Блок преимуществ — 4 карточки (иконка + заголовок + текст)
4. Категории товаров — сетка плиток с фоновыми изображениями
5. VIN-запрос — форма (VIN, контакт, описание деталей)
6. Популярные товары — сетка карточек + "Смотреть все"
7. Новости — 3 карточки (1 крупная + 2 малые)
8. Контакты — информация + Яндекс.Карта
9. SEO-текст

---

## Компоненты

### Кнопки

```
Первичная:  bg: accent, text: white, radius-md, font-weight: 600, hover: accent-hover + shadow
Вторичная:  bg: transparent, border: accent, text: accent, hover: accent-light bg
Призрачная: bg: transparent, text: text-secondary, hover: text-primary
```

### Карточка товара

```
Контейнер:   bg: surface, border, radius-md, shadow-sm, hover: shadow-card-hover + border-accent
Изображение: 1:1, object-fit: contain, bg: bg-secondary, padding: 16px
Название:    text-body, font-weight: 500, line-clamp-2
Свойства:    key-value таблица (Бренд, Код детали, Вязкость...) — text-small
Цена:        text-price, color: accent
Кнопка:      "В корзину" → при нажатии → "В корзине ✓"
```

### Каталоги марок (аккордеон-табы)

```
Активный таб:   bg: accent, text: white
Неактивный:     bg: bg-secondary, text: text-primary, border-bottom
Содержимое:     сетка марок по алфавиту (A, B, C...), 4-5 колонок
Буква секции:   text-h3, color: accent, font-weight: 700
```

### Форма VIN-запроса

```
Контейнер:   bg: bg-secondary, radius-lg, padding-xl, border
Заголовок:   "Найти запчасть?" + ссылка "Расширенная форма"
Поля:        VIN (с переключателем "Не знаю VIN"), контакт (select + input), textarea
Кнопка:      "Отправить менеджеру" — accent, крупная
```

### Поисковая строка

```
Контейнер:   bg: bg-secondary, border, radius-md, height: 42px
Внутри:      иконка лупы + input + чекбокс "Аналоги" + кнопка "Найти" (accent)
Placeholder: "Введите артикул, VIN-номер или наименование"
Autocomplete: dropdown, bg: surface, shadow-lg, результаты: бренд + артикул + название
```

---

## Отображение данных

### Цены
```
Формат:     XX XXX р. (пробел-разделитель)
Цена:       text-price, color: accent, font-weight: 700
Старая:     text-body, text-muted, line-through
```

### Наличие
```
В наличии:  ● зелёный (success) + "В наличии" или "5 шт."
Под заказ:  ● оранжевый (warning) + "Под заказ, 3 дня"
Нет:        ● красный (danger) + "Нет в наличии"
```

---

## Переключатель тем

```
Расположение: Header, 1-й уровень, справа (Sun/Moon toggle)
Логика:       data-theme на <html>, сохранение в localStorage
По умолчанию: prefers-color-scheme системы
```

---

## Адаптивность

```
sm: 640px | md: 768px | lg: 1024px | xl: 1280px | 2xl: 1440px
```

**Mobile:**
- Бургер-меню (slide-in панель справа, как у ФОРСАВТО)
- Каталоги: аккордеоны вместо табов
- Товары: 1 колонка
- VIN-форма: поля в стек

---

## Что НЕ делать

- ❌ Красный фон для больших блоков текста — только accent-полоски, кнопки, badges
- ❌ Красный текст на красном фоне
- ❌ Чисто-чёрный (#000) для текста — только #1A1A1A
- ❌ Больше 4 свойств в карточке товара
- ❌ Скрывать поисковую строку на мобильных
- ❌ Spinner при загрузке — только skeleton
- ❌ Мелкие кнопки "В корзину"
