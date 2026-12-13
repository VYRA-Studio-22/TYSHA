# Знімок стану проєкту — TYSHA

Цей документ є актуальним джерелом істини щодо структури, стану реалізації та правил подальшого розвитку проєкту **TYSHA**.

> **ПРАВИЛО ДЛЯ ВСІХ НАСТУПНИХ АГЕНТІВ:**  
> Перед початком роботи обов’язково прочитайте `PROJECT_STATE.md` та `AGENT_MEMORY.md`.  
> Після завершення внесення будь-яких змін обов’язково оновіть обидва файли:  
> 1. У `AGENT_MEMORY.md` допишіть новий розділ про ітерацію (не перезатирайте попередні!).  
> 2. У `PROJECT_STATE.md` оновіть дерево файлів, статус компонентів або перелік фіч, якщо вони змінилися.

---

## 1. Дерево файлів проєкту
```
TYSHA_prtf/
├── index.html          # Основна розмітка сторінки: семантичний HTML5, 9 секцій + модалки
├── css/
│   └── style.css       # Дизайн-система (змінні кольорів, типографіки, сітки, анімації, адаптив)
├── js/
│   ├── data.js         # База даних у моку: вілли, точки мапи, сезони, послуги, відгуки, FAQ
│   └── main.js         # Модулі інтерактивності (калькулятор, мапа, таби, фільтри, модалка, скрол)
├── AGENT_MEMORY.md     # Хронологічний журнал пам’яті, прийняті рішення та TODO
└── PROJECT_STATE.md    # Поточний знімок стану та документація проєкту
```

---

## 2. Перелік реалізованих секцій та компонентів

| № | Секція / Компонент | Розмітка (`index.html`) | Стилі (`css/style.css`) | Логіка (`js/main.js`, `js/data.js`) |
|---|--------------------|-------------------------|-------------------------|--------------------------------------|
| 1 | **Фіксований Header** | `<header class="header">` | `.header`, `.nav`, `.header-actions` | Скрол-детекція (`stickyHeader()`), мобільний бургер |
| 2 | **Мобільне меню** | `<nav class="mobile-nav">` | `.mobile-nav`, `.mobile-nav.active` | `toggleMobileMenu()`, кліки по якірних лінках |
| 3 | **Hero-секція (100vh)** | `<section class="hero">` | `.hero`, `.hero-overlay`, `.hero-title` | Кнопки вибору дат, перехід до калькулятора |
| 4 | **Швидка панель бронювання** | `.quick-booking-bar` | `.quick-booking-bar`, `.quick-field` | `initQuickBooking()`, синхронізація з калькулятором |
| 5 | **Філософія місця (Editorial)** | `<section class="philosophy">` | `.editorial-grid`, `.quote-block`, `.stats-row` | Скрол-анімації, асиметрична сітка фото |
| 6 | **Каталог вілл із фільтром** | `<section class="villas">` | `.villa-card`, `.villa-gallery`, `.filters` | `renderVillas()`, `filterVillas()`, слайдер фото |
| 7 | **Путівник територією (Мапа)** | `<section class="territory-map">` | `.map-canvas`, `.map-pin`, `.location-card` | `initInteractiveMap()`, кліки по пінах |
| 8 | **Сезони та враження** | `<section class="seasons">` | `.season-tabs`, `.season-card` | `initSeasonTabs()`, плавна зміна карток вражень |
| 9 | **Калькулятор бронювання** | `<section class="calculator-section">` | `.calc-wrapper`, `.calc-receipt`, `.addons` | `initBookingCalculator()`, `recalculateTotal()` |
| 10 | **Модальне вікно бронювання** | `<div class="modal" id="bookingModal">` | `.modal-overlay`, `.modal-content` | `openBookingModal()`, `submitBooking()` |
| 11 | **Відгуки гостей (Слайдер)** | `<section class="reviews">` | `.reviews-slider`, `.review-card` | `initReviewsSlider()`, навігація вперед/назад |
| 12 | **FAQ (Плавний акордеон)** | `<section class="faq">` | `.accordion-item`, `.accordion-body` | `initFaqAccordion()`, відкриття одного елемента |
| 13 | **Преміальний Footer** | `<footer class="footer">` | `.footer`, `.footer-grid`, `.newsletter-form` | Підписка на розсилку, копіювання контактів |
| 14 | **Toast-сповіщення** | `<div class="toast" id="toast">` | `.toast`, `.toast.show` | `showToast(message, type)` |

---

## 3. Ключові константи та селектори в JS
- Конфігурація даних: глобальний об’єкт `TYSHA_DATA` у `js/data.js`.
- Ініціалізація сторінки: виклик `document.addEventListener('DOMContentLoaded', ...)` у `js/main.js`.
- Селектор форми калькулятора: `#bookingCalcForm`.
- Модалка підтвердження: `#bookingModal`.
- Повідомлення: `#toastMessage`.

---

## 4. Поточний статус
- [x] Розроблено та структуровано модуль даних `js/data.js`.
- [x] Створено повний макет семантичного `index.html`.
- [x] Створено стильну та адаптивну дизайн-систему `css/style.css`.
- [x] Написано чистий модульний `js/main.js` з усіма фічами.
- [x] Створено файли збереження контексту `AGENT_MEMORY.md` та `PROJECT_STATE.md`.
