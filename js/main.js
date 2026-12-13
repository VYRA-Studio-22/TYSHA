/**
 * TYSHA — Преміальний лісовий глемпінг та еко-готель
 * js/main.js — Головний модуль інтерактивності
 */

document.addEventListener('DOMContentLoaded', () => {
  // Ініціалізація всіх підсистем сторінки
  initStickyHeader();
  initMobileMenu();
  initQuickBooking();
  renderVillas();
  initVillaFilters();
  initInteractiveMap();
  initSeasonTabs();
  initBookingCalculator();
  initBookingModal();
  initReviewsSlider();
  initFaqAccordion();
  initFooterAndUtils();
  initScrollReveal();
});

/* ==========================================
   1. ФІКСОВАНИЙ ПРОЗОРИЙ HEADER (STICKY)
   ========================================== */
function initStickyHeader() {
  const header = document.getElementById('header');
  if (!header) return;

  const handleScroll = () => {
    if (window.scrollY > 40) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  };

  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll();
}

/* ==========================================
   2. МОБІЛЬНЕ НАВІГАЦІЙНЕ МЕНЮ
   ========================================== */
function initMobileMenu() {
  const burgerBtn = document.getElementById('burgerBtn');
  const mobileMenu = document.getElementById('mobileMenu');
  const closeBtn = document.getElementById('mobileCloseBtn');
  const links = document.querySelectorAll('.mobile-nav-link, .mobile-book-btn');

  if (!burgerBtn || !mobileMenu) return;

  const openMenu = () => {
    mobileMenu.classList.add('active');
    mobileMenu.setAttribute('aria-hidden', 'false');
    burgerBtn.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
  };

  const closeMenu = () => {
    mobileMenu.classList.remove('active');
    mobileMenu.setAttribute('aria-hidden', 'true');
    burgerBtn.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  };

  burgerBtn.addEventListener('click', openMenu);
  if (closeBtn) closeBtn.addEventListener('click', closeMenu);

  // Закриття кліком по оверлею
  mobileMenu.addEventListener('click', (e) => {
    if (e.target === mobileMenu) closeMenu();
  });

  // Закриття кліком по посиланнях меню
  links.forEach((link) => {
    link.addEventListener('click', closeMenu);
  });

  // Закриття клавішею Escape
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && mobileMenu.classList.contains('active')) {
      closeMenu();
    }
  });
}

/* ==========================================
   3. ШВИДКА ПАНЕЛЬ БРОНЮВАННЯ (HERO QUICK BAR)
   ========================================== */
function initQuickBooking() {
  const checkInInput = document.getElementById('quickCheckIn');
  const checkOutInput = document.getElementById('quickCheckOut');
  const villaSelect = document.getElementById('quickVillaSelect');
  const guestsSelect = document.getElementById('quickGuestsSelect');
  const submitBtn = document.getElementById('quickSubmitBtn');

  if (!checkInInput || !checkOutInput) return;

  // Встановлюємо дати за замовчуванням (через 7 днів на 3 ночі)
  const today = new Date();
  const defaultCheckIn = new Date(today);
  defaultCheckIn.setDate(today.getDate() + 7);

  const defaultCheckOut = new Date(defaultCheckIn);
  defaultCheckOut.setDate(defaultCheckIn.getDate() + 3);

  const formatDate = (d) => d.toISOString().split('T')[0];

  checkInInput.min = formatDate(today);
  checkInInput.value = formatDate(defaultCheckIn);

  checkOutInput.min = formatDate(defaultCheckIn);
  checkOutInput.value = formatDate(defaultCheckOut);

  // Валідація зв’язки дат
  checkInInput.addEventListener('change', () => {
    const inDate = new Date(checkInInput.value);
    const minOut = new Date(inDate);
    minOut.setDate(minOut.getDate() + 1);
    checkOutInput.min = formatDate(minOut);

    if (new Date(checkOutInput.value) <= inDate) {
      checkOutInput.value = formatDate(minOut);
    }
  });

  if (submitBtn) {
    submitBtn.addEventListener('click', () => {
      const selectedVilla = villaSelect ? villaSelect.value : 'a-frame';
      const inDate = checkInInput.value;
      const outDate = checkOutInput.value;
      const guests = guestsSelect ? parseInt(guestsSelect.value, 10) : 2;

      // Синхронізуємо з головним калькулятором
      applyDataToCalculator(selectedVilla, inDate, outDate, guests);

      // Плавний скрол до калькулятора
      const calcElem = document.getElementById('calculator');
      if (calcElem) {
        calcElem.scrollIntoView({ behavior: 'smooth' });
        showToast('Параметри заїзду перенесено в калькулятор', '🌿');
      }
    });
  }
}

/* ==========================================
   4. КАТАЛОГ ВІЛЛ І ФІЛЬТРАЦІЯ
   ========================================== */
let currentVillaFilters = 'all';

function renderVillas(filter = 'all') {
  const container = document.getElementById('villasContainer');
  if (!container || !TYSHA_DATA.villas) return;

  let villas = TYSHA_DATA.villas;

  if (filter === 'couple') {
    villas = villas.filter((v) => v.capacity <= 2);
  } else if (filter === 'tub') {
    villas = villas.filter((v) => v.hasTub === true);
  } else if (filter === 'family') {
    villas = villas.filter((v) => v.capacity >= 4);
  }

  container.innerHTML = villas
    .map((villa) => {
      const imagesHtml = villa.images
        .map(
          (img, idx) => `
          <img src="${img.url}" 
               alt="${img.alt}" 
               class="villa-img ${idx === 0 ? 'active' : ''}" 
               data-index="${idx}" 
               loading="lazy" 
               style="${idx !== 0 ? 'display: none;' : ''}">
        `
        )
        .join('');

      const dotsHtml = villa.images
        .map(
          (_, idx) => `
          <span class="gallery-dot ${idx === 0 ? 'active' : ''}" data-target-index="${idx}"></span>
        `
        )
        .join('');

      const amenitiesHtml = villa.amenities
        .slice(0, 4)
        .map(
          (item) => `
          <div class="amenity-item">
            <span class="amenity-check">✓</span>
            <span>${item}</span>
          </div>
        `
        )
        .join('');

      return `
        <article class="villa-card" data-id="${villa.id}">
          <div class="villa-gallery">
            <div class="villa-img-wrap">
              ${imagesHtml}
            </div>

            <div class="villa-badges">
              <span class="villa-badge badge-terracotta">${villa.badge}</span>
              <span class="villa-badge">${villa.tag}</span>
            </div>

            <button type="button" class="gallery-nav-btn gallery-prev" aria-label="Попереднє фото">‹</button>
            <button type="button" class="gallery-nav-btn gallery-next" aria-label="Наступне фото">›</button>

            <div class="gallery-dots">
              ${dotsHtml}
            </div>
          </div>

          <div class="villa-content">
            <div class="villa-specs">
              <span class="villa-spec-item">${villa.area} м² площа</span>
              <span class="spec-dot"></span>
              <span class="villa-spec-item">${villa.capacityLabel}</span>
              ${villa.hasTub ? '<span class="spec-dot"></span><span class="villa-spec-item">Купіль фурако</span>' : ''}
            </div>

            <h3 class="villa-title">${villa.name}</h3>
            <p class="villa-subtitle">${villa.subtitle}</p>

            <div class="villa-amenities-list">
              ${amenitiesHtml}
            </div>

            <div class="villa-footer">
              <div class="villa-price-wrap">
                <span class="price-val">${formatUAH(villa.price)}</span>
                <span class="price-sub">за добу перебування</span>
              </div>

              <button type="button" class="btn btn-terracotta select-villa-btn" data-villa-id="${villa.id}">
                <span>Обрати цей будинок</span>
              </button>
            </div>
          </div>
        </article>
      `;
    })
    .join('');

  initVillaGalleries();
  initSelectVillaButtons();
}

function initVillaFilters() {
  const filterBtns = document.querySelectorAll('.filter-btn');
  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      const filter = btn.getAttribute('data-filter') || 'all';
      currentVillaFilters = filter;
      renderVillas(filter);
    });
  });
}

// Внутрішній слайдер фото картки
function initVillaGalleries() {
  const galleries = document.querySelectorAll('.villa-gallery');
  galleries.forEach((gallery) => {
    const images = gallery.querySelectorAll('.villa-img');
    const dots = gallery.querySelectorAll('.gallery-dot');
    const prevBtn = gallery.querySelector('.gallery-prev');
    const nextBtn = gallery.querySelector('.gallery-next');

    let currentIndex = 0;

    const showSlide = (idx) => {
      images.forEach((img, i) => {
        img.style.display = i === idx ? 'block' : 'none';
      });
      dots.forEach((dot, i) => {
        dot.classList.toggle('active', i === idx);
      });
      currentIndex = idx;
    };

    if (prevBtn) {
      prevBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const newIndex = (currentIndex - 1 + images.length) % images.length;
        showSlide(newIndex);
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const newIndex = (currentIndex + 1) % images.length;
        showSlide(newIndex);
      });
    }

    dots.forEach((dot, i) => {
      dot.addEventListener('click', (e) => {
        e.stopPropagation();
        showSlide(i);
      });
    });
  });
}

// Кнопка «Обрати цей будинок» у картці
function initSelectVillaButtons() {
  const btns = document.querySelectorAll('.select-villa-btn');
  btns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const villaId = btn.getAttribute('data-villa-id');
      const villa = TYSHA_DATA.villas.find((v) => v.id === villaId);

      const calcSelect = document.getElementById('calcVillaSelect');
      if (calcSelect && villaId) {
        calcSelect.value = villaId;
        // Викликаємо перерахунок
        calcSelect.dispatchEvent(new Event('change'));
      }

      const calcElem = document.getElementById('calculator');
      if (calcElem) {
        calcElem.scrollIntoView({ behavior: 'smooth' });
      }

      if (villa) {
        showToast(`Будинок «${villa.name}» обрано для розрахунку`, '✨');
      }
    });
  });
}

/* ==========================================
   5. ПУТІВНИК ТЕРИТОРІЄЮ (ІНТЕРАКТИВНА МАПА)
   ========================================== */
function initInteractiveMap() {
  const pinsContainer = document.getElementById('mapPinsContainer');
  const detailsCard = document.getElementById('mapDetailsCard');

  if (!pinsContainer || !detailsCard || !TYSHA_DATA.mapLocations) return;

  let activeLocationId = TYSHA_DATA.mapLocations[0].id;

  // Рендер пінів
  pinsContainer.innerHTML = TYSHA_DATA.mapLocations
    .map((loc, idx) => {
      return `
        <div class="map-pin ${loc.id === activeLocationId ? 'active' : ''}" 
             data-loc-id="${loc.id}" 
             style="left: ${loc.coords.x}%; top: ${loc.coords.y}%;"
             role="button"
             tabindex="0"
             aria-label="${loc.title}">
          <div class="map-pin-inner">
            <span>${idx + 1}</span>
          </div>
          <div class="map-pin-tooltip">${loc.title}</div>
        </div>
      `;
    })
    .join('');

  // Функція оновлення картки деталей
  const updateDetailsCard = (locId) => {
    const loc = TYSHA_DATA.mapLocations.find((l) => l.id === locId);
    if (!loc) return;

    activeLocationId = locId;

    // Оновлюємо активні класи пінів
    const pins = pinsContainer.querySelectorAll('.map-pin');
    pins.forEach((pin) => {
      pin.classList.toggle('active', pin.getAttribute('data-loc-id') === locId);
    });

    const featuresHtml = loc.features
      .map(
        (f) => `
        <div class="details-feature-item">
          <span class="feature-bullet"></span>
          <span>${f}</span>
        </div>
      `
      )
      .join('');

    detailsCard.innerHTML = `
      <div class="details-media">
        <img src="${loc.image}" alt="${loc.title}" class="details-img" loading="lazy">
        <span class="details-badge">${loc.badge}</span>
      </div>

      <div class="details-body">
        <h3 class="details-title">${loc.title}</h3>
        <div class="details-hours">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="12" cy="12" r="10"/>
            <polyline points="12 6 12 12 16 14"/>
          </svg>
          <span>${loc.hours}</span>
        </div>

        <p class="details-desc">${loc.description}</p>

        <div class="details-features-title">Особливості локації:</div>
        <div class="details-features-list">
          ${featuresHtml}
        </div>

        <button type="button" class="btn btn-outline btn-block" onclick="document.getElementById('calculator').scrollIntoView({behavior: 'smooth'})">
          <span>Спланувати візит</span>
        </button>
      </div>
    `;
  };

  // Клік по піну
  pinsContainer.addEventListener('click', (e) => {
    const pin = e.target.closest('.map-pin');
    if (!pin) return;
    const locId = pin.getAttribute('data-loc-id');
    if (locId) updateDetailsCard(locId);
  });

  // Первинний рендер першої локації
  updateDetailsCard(activeLocationId);
}

/* ==========================================
   6. СЕЗОНИ ТА ВРАЖЕННЯ (ВКЛАДКИ ЛІТО / ЗИМА)
   ========================================== */
function initSeasonTabs() {
  const tabBtns = document.querySelectorAll('.season-tab-btn');
  const taglineElem = document.getElementById('seasonTagline');
  const expContainer = document.getElementById('experiencesContainer');

  if (!tabBtns.length || !expContainer || !TYSHA_DATA.seasons) return;

  const renderSeason = (seasonKey) => {
    const seasonData = TYSHA_DATA.seasons[seasonKey];
    if (!seasonData) return;

    if (taglineElem) {
      taglineElem.textContent = seasonData.tagline;
    }

    expContainer.innerHTML = seasonData.experiences
      .map(
        (exp) => `
        <div class="experience-card">
          <div class="exp-media">
            <img src="${exp.image}" alt="${exp.title}" class="exp-img" loading="lazy">
            <span class="exp-category">${exp.category}</span>
          </div>

          <div class="exp-body">
            <span class="exp-time">${exp.time}</span>
            <h3 class="exp-title">${exp.title}</h3>
            <p class="exp-desc">${exp.description}</p>
          </div>
        </div>
      `
      )
      .join('');
  };

  tabBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      tabBtns.forEach((b) => {
        b.classList.remove('active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-selected', 'true');

      const seasonKey = btn.getAttribute('data-season') || 'summer';
      renderSeason(seasonKey);
    });
  });

  // Початковий рендер літнього сезону
  renderSeason('summer');
}

/* ==========================================
   7. ІНТЕРАКТИВНИЙ КАЛЬКУЛЯТОР БРОНЮВАННЯ
   ========================================== */
let bookingState = {
  villaId: 'a-frame',
  checkIn: '',
  checkOut: '',
  nights: 3,
  adults: 2,
  children: 0,
  addons: {},
  basePrice: 0,
  addonsPrice: 0,
  discountPrice: 0,
  totalPrice: 0
};

function initBookingCalculator() {
  const villaSelect = document.getElementById('calcVillaSelect');
  const checkInInput = document.getElementById('calcCheckIn');
  const checkOutInput = document.getElementById('calcCheckOut');
  const addonsContainer = document.getElementById('calcAddonsList');
  const decAdults = document.getElementById('decAdults');
  const incAdults = document.getElementById('incAdults');
  const decChildren = document.getElementById('decChildren');
  const incChildren = document.getElementById('incChildren');
  const valAdults = document.getElementById('valAdults');
  const valChildren = document.getElementById('valChildren');

  if (!villaSelect || !checkInInput || !checkOutInput) return;

  // 1. Заповнюємо селектор вілл
  villaSelect.innerHTML = TYSHA_DATA.villas
    .map(
      (v) => `
      <option value="${v.id}">${v.name} (${formatUAH(v.price)} / доба, до ${v.capacity} осіб)</option>
    `
    )
    .join('');

  // 2. Заповнюємо чекбокси послуг
  if (addonsContainer && TYSHA_DATA.extraServices) {
    addonsContainer.innerHTML = TYSHA_DATA.extraServices
      .map(
        (addon) => `
        <label class="addon-card" for="addon_${addon.id}">
          <input type="checkbox" id="addon_${addon.id}" class="addon-checkbox" data-id="${addon.id}">
          <div class="addon-info">
            <div class="addon-header-row">
              <span class="addon-name">${addon.name}</span>
              <span class="addon-price">+${formatUAH(addon.price)} ${addon.type === 'per_day' ? '/ день' : ''}</span>
            </div>
            <p class="addon-desc">${addon.description}</p>
          </div>
        </label>
      `
      )
      .join('');
  }

  // 3. Встановлюємо дати за замовчуванням
  const today = new Date();
  const defIn = new Date(today);
  defIn.setDate(today.getDate() + 7);
  const defOut = new Date(defIn);
  defOut.setDate(defIn.getDate() + 3);

  const formatDate = (d) => d.toISOString().split('T')[0];

  checkInInput.min = formatDate(today);
  checkInInput.value = formatDate(defIn);
  checkOutInput.min = formatDate(defIn);
  checkOutInput.value = formatDate(defOut);

  bookingState.villaId = villaSelect.value;
  bookingState.checkIn = checkInInput.value;
  bookingState.checkOut = checkOutInput.value;

  // 4. Події форми
  villaSelect.addEventListener('change', () => {
    bookingState.villaId = villaSelect.value;
    validateCapacity();
    recalculateBooking();
  });

  checkInInput.addEventListener('change', () => {
    const inDate = new Date(checkInInput.value);
    const minOut = new Date(inDate);
    minOut.setDate(minOut.getDate() + 1);
    checkOutInput.min = formatDate(minOut);

    if (new Date(checkOutInput.value) <= inDate) {
      checkOutInput.value = formatDate(minOut);
    }
    bookingState.checkIn = checkInInput.value;
    bookingState.checkOut = checkOutInput.value;
    recalculateBooking();
  });

  checkOutInput.addEventListener('change', () => {
    bookingState.checkIn = checkInInput.value;
    bookingState.checkOut = checkOutInput.value;
    recalculateBooking();
  });

  // Лічильники гостей
  const updateGuestDisplays = () => {
    if (valAdults) valAdults.textContent = bookingState.adults;
    if (valChildren) valChildren.textContent = bookingState.children;
    validateCapacity();
    recalculateBooking();
  };

  if (decAdults) {
    decAdults.addEventListener('click', () => {
      if (bookingState.adults > 1) {
        bookingState.adults--;
        updateGuestDisplays();
      }
    });
  }

  if (incAdults) {
    incAdults.addEventListener('click', () => {
      const villa = TYSHA_DATA.villas.find((v) => v.id === bookingState.villaId);
      const maxCap = villa ? villa.capacity : 6;
      if (bookingState.adults + bookingState.children < maxCap) {
        bookingState.adults++;
        updateGuestDisplays();
      } else {
        showToast(`Максимальна місткість цієї вілли: ${maxCap} осіб`, '⚠️');
      }
    });
  }

  if (decChildren) {
    decChildren.addEventListener('click', () => {
      if (bookingState.children > 0) {
        bookingState.children--;
        updateGuestDisplays();
      }
    });
  }

  if (incChildren) {
    incChildren.addEventListener('click', () => {
      const villa = TYSHA_DATA.villas.find((v) => v.id === bookingState.villaId);
      const maxCap = villa ? villa.capacity : 6;
      if (bookingState.adults + bookingState.children < maxCap) {
        bookingState.children++;
        updateGuestDisplays();
      } else {
        showToast(`Максимальна місткість цієї вілли: ${maxCap} осіб`, '⚠️');
      }
    });
  }

  // Обробка чекбоксів послуг
  if (addonsContainer) {
    addonsContainer.addEventListener('change', (e) => {
      if (e.target.classList.contains('addon-checkbox')) {
        const addonId = e.target.getAttribute('data-id');
        const card = e.target.closest('.addon-card');
        if (card) {
          card.classList.toggle('selected', e.target.checked);
        }
        bookingState.addons[addonId] = e.target.checked;
        recalculateBooking();
      }
    });
  }

  // Первинний розрахунок
  validateCapacity();
  recalculateBooking();
}

// Валідація місткості обраної вілли
function validateCapacity() {
  const villa = TYSHA_DATA.villas.find((v) => v.id === bookingState.villaId);
  if (!villa) return;

  const hintElem = document.getElementById('capacityLimitHint');
  if (hintElem) {
    hintElem.textContent = `Макс. ${villa.capacity} гостей для цієї вілли`;
  }

  const priceHint = document.getElementById('calcVillaPriceHint');
  if (priceHint) {
    priceHint.textContent = `${formatUAH(villa.price)} / ніч`;
  }

  const totalGuests = bookingState.adults + bookingState.children;
  if (totalGuests > villa.capacity) {
    bookingState.adults = Math.min(2, villa.capacity);
    bookingState.children = Math.max(0, villa.capacity - bookingState.adults);
    const valAdults = document.getElementById('valAdults');
    const valChildren = document.getElementById('valChildren');
    if (valAdults) valAdults.textContent = bookingState.adults;
    if (valChildren) valChildren.textContent = bookingState.children;
  }
}

// Перерахунок вартості бронювання та оновлення живого чека
function recalculateBooking() {
  const villa = TYSHA_DATA.villas.find((v) => v.id === bookingState.villaId);
  if (!villa) return;

  // Розрахунок ночей
  const inDate = new Date(bookingState.checkIn);
  const outDate = new Date(bookingState.checkOut);
  const diffTime = Math.max(0, outDate - inDate);
  const nights = Math.max(1, Math.round(diffTime / (1000 * 60 * 60 * 24)));
  bookingState.nights = nights;

  // Вартість проживання
  const basePrice = villa.price * nights;
  bookingState.basePrice = basePrice;

  // Знижка 15% при бронюванні від 3 ночей
  let discountPrice = 0;
  if (nights >= 3) {
    discountPrice = Math.round(basePrice * 0.15);
  }
  bookingState.discountPrice = discountPrice;

  // Вартість додаткових послуг
  let addonsPrice = 0;
  const addonsSelectedList = [];

  if (TYSHA_DATA.extraServices) {
    TYSHA_DATA.extraServices.forEach((addon) => {
      if (bookingState.addons[addon.id]) {
        let cost = addon.price;
        if (addon.type === 'per_day') {
          cost = addon.price * nights;
        }
        addonsPrice += cost;
        addonsSelectedList.push({
          name: addon.name,
          cost: cost
        });
      }
    });
  }
  bookingState.addonsPrice = addonsPrice;

  // Загальна вартість
  const totalPrice = basePrice - discountPrice + addonsPrice;
  bookingState.totalPrice = totalPrice;

  // Оновлюємо чек праворуч
  const receiptVillaName = document.getElementById('receiptVillaName');
  const receiptDatesRange = document.getElementById('receiptDatesRange');
  const receiptNightsTitle = document.getElementById('receiptNightsTitle');
  const receiptBasePrice = document.getElementById('receiptBasePrice');
  const receiptAddonsDetails = document.getElementById('receiptAddonsDetails');
  const receiptDiscountLine = document.getElementById('receiptDiscountLine');
  const receiptDiscountVal = document.getElementById('receiptDiscountVal');
  const receiptTotalSum = document.getElementById('receiptTotalSum');

  if (receiptVillaName) receiptVillaName.textContent = villa.name;

  if (receiptDatesRange) {
    receiptDatesRange.textContent = `${formatDisplayDate(inDate)} — ${formatDisplayDate(outDate)} (${nights} ${getNightsDeclension(nights)})`;
  }

  if (receiptNightsTitle) {
    receiptNightsTitle.textContent = `Проживання (${nights} ${getNightsDeclension(nights)} × ${formatUAH(villa.price)})`;
  }

  if (receiptBasePrice) {
    receiptBasePrice.textContent = formatUAH(basePrice);
  }

  if (receiptAddonsDetails) {
    if (addonsSelectedList.length > 0) {
      receiptAddonsDetails.innerHTML = addonsSelectedList
        .map(
          (item) => `
          <div class="receipt-addon-item">
            <span>+ ${item.name}</span>
            <span>${formatUAH(item.cost)}</span>
          </div>
        `
        )
        .join('');
      receiptAddonsDetails.style.display = 'flex';
    } else {
      receiptAddonsDetails.innerHTML = '';
      receiptAddonsDetails.style.display = 'none';
    }
  }

  if (receiptDiscountLine && receiptDiscountVal) {
    if (discountPrice > 0) {
      receiptDiscountLine.style.display = 'flex';
      receiptDiscountVal.textContent = `- ${formatUAH(discountPrice)}`;
    } else {
      receiptDiscountLine.style.display = 'none';
    }
  }

  if (receiptTotalSum) {
    receiptTotalSum.textContent = formatUAH(totalPrice);
  }
}

// Застосування значень із зовнішніх віджетів до калькулятора
function applyDataToCalculator(villaId, inDate, outDate, guests) {
  const villaSelect = document.getElementById('calcVillaSelect');
  const checkInInput = document.getElementById('calcCheckIn');
  const checkOutInput = document.getElementById('calcCheckOut');

  if (villaSelect && villaId) {
    villaSelect.value = villaId;
    bookingState.villaId = villaId;
  }

  if (checkInInput && inDate) {
    checkInInput.value = inDate;
    bookingState.checkIn = inDate;
  }

  if (checkOutInput && outDate) {
    checkOutInput.value = outDate;
    bookingState.checkOut = outDate;
  }

  if (guests) {
    bookingState.adults = Math.min(guests, 2);
    bookingState.children = Math.max(0, guests - 2);
    const valAdults = document.getElementById('valAdults');
    const valChildren = document.getElementById('valChildren');
    if (valAdults) valAdults.textContent = bookingState.adults;
    if (valChildren) valChildren.textContent = bookingState.children;
  }

  validateCapacity();
  recalculateBooking();
}

/* ==========================================
   8. МОДАЛЬНЕ ВІКНО БРОНЮВАННЯ
   ========================================== */
function initBookingModal() {
  const openBtn = document.getElementById('openBookingModalBtn');
  const modal = document.getElementById('bookingModal');
  const backdrop = document.getElementById('modalBackdrop');
  const closeBtn = document.getElementById('modalCloseBtn');
  const bookingForm = document.getElementById('modalBookingForm');
  const successCloseBtn = document.getElementById('successCloseBtn');

  const stepForm = document.getElementById('modalStepForm');
  const stepSuccess = document.getElementById('modalStepSuccess');

  if (!modal) return;

  const openModal = () => {
    recalculateBooking();
    populateModalSummary();

    if (stepForm) stepForm.style.display = 'block';
    if (stepSuccess) stepSuccess.style.display = 'none';

    modal.classList.add('active');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  };

  const closeModal = () => {
    modal.classList.remove('active');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  };

  if (openBtn) openBtn.addEventListener('click', openModal);
  if (closeBtn) closeBtn.addEventListener('click', closeModal);
  if (backdrop) backdrop.addEventListener('click', closeModal);
  if (successCloseBtn) successCloseBtn.addEventListener('click', closeModal);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('active')) {
      closeModal();
    }
  });

  // Заповнення зводки замовлення
  const populateModalSummary = () => {
    const villa = TYSHA_DATA.villas.find((v) => v.id === bookingState.villaId);
    const sumVilla = document.getElementById('modalSummaryVilla');
    const sumDates = document.getElementById('modalSummaryDates');
    const sumGuests = document.getElementById('modalSummaryGuests');
    const sumAddons = document.getElementById('modalSummaryAddons');
    const sumTotal = document.getElementById('modalSummaryTotal');

    if (sumVilla && villa) sumVilla.textContent = villa.name;

    if (sumDates) {
      const inD = new Date(bookingState.checkIn);
      const outD = new Date(bookingState.checkOut);
      sumDates.textContent = `${formatDisplayDate(inD)} — ${formatDisplayDate(outD)} (${bookingState.nights} ${getNightsDeclension(bookingState.nights)})`;
    }

    if (sumGuests) {
      const gParts = [];
      if (bookingState.adults > 0) gParts.push(`${bookingState.adults} дорослих`);
      if (bookingState.children > 0) gParts.push(`${bookingState.children} дітей`);
      sumGuests.textContent = gParts.join(', ');
    }

    if (sumAddons) {
      const activeAddons = [];
      if (TYSHA_DATA.extraServices) {
        TYSHA_DATA.extraServices.forEach((a) => {
          if (bookingState.addons[a.id]) activeAddons.push(a.name);
        });
      }
      sumAddons.textContent = activeAddons.length > 0 ? activeAddons.join(', ') : 'Не обрано';
    }

    if (sumTotal) {
      sumTotal.textContent = formatUAH(bookingState.totalPrice);
    }
  };

  // Відправка заявки
  if (bookingForm) {
    bookingForm.addEventListener('submit', (e) => {
      e.preventDefault();

      const nameInput = document.getElementById('clientName');
      const phoneInput = document.getElementById('clientPhone');
      const emailInput = document.getElementById('clientEmail');

      if (!nameInput.value.trim() || !phoneInput.value.trim() || !emailInput.value.trim()) {
        showToast('Будь ласка, заповніть обов’язкові поля', '⚠️');
        return;
      }

      const submitBtn = document.getElementById('submitBookingBtn');
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<span>Обробка заявки...</span>';
      }

      // Симуляція відправки на сервер
      setTimeout(() => {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.innerHTML = '<span>Підтвердити та надіслати заявку</span>';
        }

        // Генерація номеру броні
        const randomCode = Math.floor(1000 + Math.random() * 9000);
        const codeElem = document.getElementById('bookingCode');
        if (codeElem) codeElem.textContent = randomCode;

        const succDatesElem = document.getElementById('successDates');
        if (succDatesElem) {
          const inD = new Date(bookingState.checkIn);
          const outD = new Date(bookingState.checkOut);
          succDatesElem.textContent = `${formatDisplayDate(inD)} — ${formatDisplayDate(outD)}`;
        }

        if (stepForm) stepForm.style.display = 'none';
        if (stepSuccess) stepSuccess.style.display = 'block';

        showToast('Заявку успішно оформлено! Очікуйте дзвінка', '🎉');
      }, 600);
    });
  }
}

/* ==========================================
   9. СЛАЙДЕР ВІДГУКІВ ГОСТЕЙ
   ========================================== */
function initReviewsSlider() {
  const track = document.getElementById('reviewsTrack');
  const dotsContainer = document.getElementById('reviewsDots');
  const prevBtn = document.getElementById('prevReviewBtn');
  const nextBtn = document.getElementById('nextReviewBtn');

  if (!track || !TYSHA_DATA.reviews) return;

  const reviews = TYSHA_DATA.reviews;
  let currentIndex = 0;

  const renderSlides = () => {
    // На широких екранах показуємо 2 відгуки, на мобільних 1
    const isMobile = window.innerWidth <= 992;
    const itemsToShow = isMobile ? 1 : 2;
    const maxIndex = reviews.length - itemsToShow;

    track.innerHTML = '';
    const slice = reviews.slice(currentIndex, currentIndex + itemsToShow);

    slice.forEach((rev) => {
      const card = document.createElement('div');
      card.className = 'review-card';
      card.innerHTML = `
        <div>
          <div class="review-stars">★★★★★</div>
          <p class="review-text">${rev.text}</p>
        </div>
        <div class="review-author-wrap">
          <img src="${rev.avatar}" alt="${rev.name}" class="review-avatar" loading="lazy">
          <div class="review-author-info">
            <span class="review-author-name">${rev.name}</span>
            <span class="review-meta">${rev.city} • ${rev.cabin} • ${rev.date}</span>
          </div>
        </div>
      `;
      track.appendChild(card);
    });

    // Оновлюємо крапки
    if (dotsContainer) {
      dotsContainer.innerHTML = '';
      const totalDots = reviews.length - itemsToShow + 1;
      for (let i = 0; i < totalDots; i++) {
        const dot = document.createElement('span');
        dot.className = `slider-dot ${i === currentIndex ? 'active' : ''}`;
        dot.addEventListener('click', () => {
          currentIndex = i;
          renderSlides();
        });
        dotsContainer.appendChild(dot);
      }
    }
  };

  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      const isMobile = window.innerWidth <= 992;
      const itemsToShow = isMobile ? 1 : 2;
      const maxIndex = reviews.length - itemsToShow;
      currentIndex = currentIndex > 0 ? currentIndex - 1 : maxIndex;
      renderSlides();
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      const isMobile = window.innerWidth <= 992;
      const itemsToShow = isMobile ? 1 : 2;
      const maxIndex = reviews.length - itemsToShow;
      currentIndex = currentIndex < maxIndex ? currentIndex + 1 : 0;
      renderSlides();
    });
  }

  window.addEventListener('resize', renderSlides);
  renderSlides();
}

/* ==========================================
   10. ПЛАВНИЙ АКОРДЕОН FAQ
   ========================================== */
function initFaqAccordion() {
  const accordion = document.getElementById('faqAccordion');
  if (!accordion || !TYSHA_DATA.faqs) return;

  accordion.innerHTML = TYSHA_DATA.faqs
    .map(
      (item, idx) => `
      <div class="accordion-item ${idx === 0 ? 'active' : ''}">
        <button type="button" class="accordion-header" aria-expanded="${idx === 0 ? 'true' : 'false'}">
          <span>${item.question}</span>
          <span class="accordion-icon">+</span>
        </button>
        <div class="accordion-content">
          <div class="accordion-body">
            ${item.answer}
          </div>
        </div>
      </div>
    `
    )
    .join('');

  const items = accordion.querySelectorAll('.accordion-item');

  items.forEach((item) => {
    const header = item.querySelector('.accordion-header');
    header.addEventListener('click', () => {
      const isActive = item.classList.contains('active');

      // Закриваємо сусідні елементи
      items.forEach((other) => {
        other.classList.remove('active');
        const h = other.querySelector('.accordion-header');
        if (h) h.setAttribute('aria-expanded', 'false');
      });

      if (!isActive) {
        item.classList.add('active');
        header.setAttribute('aria-expanded', 'true');
      }
    });
  });
}

/* ==========================================
   11. ФУТЕР, КОПІЮВАННЯ GPS ТА ПІДПИСКА
   ========================================== */
function initFooterAndUtils() {
  // Копіювання GPS
  const copyGpsBtn = document.getElementById('copyGpsBtn');
  if (copyGpsBtn) {
    copyGpsBtn.addEventListener('click', () => {
      const coords = '48°21\'44.2"N 24°32\'18.7"E';
      navigator.clipboard.writeText(coords).then(() => {
        showToast('GPS-координати скопійовано в буфер обміну', '📍');
      });
    });
  }

  // Підписка на розсилку
  const newsletterForm = document.getElementById('newsletterForm');
  if (newsletterForm) {
    newsletterForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = document.getElementById('newsletterEmail');
      if (input && input.value.trim()) {
        showToast('Дякуємо! Ви у закритому клубі TYSHA', '✨');
        input.value = '';
      }
    });
  }
}

/* ==========================================
   12. СКРОЛ-АНІМАЦІЇ (REVEAL ON SCROLL)
   ========================================== */
function initScrollReveal() {
  const elements = document.querySelectorAll('.reveal');
  if (!elements.length) return;

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          obs.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.15 }
  );

  elements.forEach((el) => observer.observe(el));
}

/* ==========================================
   13. ДОПОМІЖНІ ФУНКЦІЇ (HELPERS)
   ========================================== */
function formatUAH(num) {
  return new Intl.NumberFormat('uk-UA').format(num) + ' ₴';
}

function formatDisplayDate(date) {
  const months = [
    'січня',
    'лютого',
    'березня',
    'квітня',
    'травня',
    'червня',
    'липня',
    'серпня',
    'вересня',
    'жовтня',
    'листопада',
    'грудня'
  ];
  return `${date.getDate()} ${months[date.getMonth()]}`;
}

function getNightsDeclension(n) {
  if (n % 10 === 1 && n % 100 !== 11) return 'ніч';
  if (n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20)) return 'ночі';
  return 'ночей';
}

// Toast сповіщення
let toastTimer = null;
function showToast(message, icon = '🌿') {
  const toast = document.getElementById('toastNotification');
  const toastMsg = document.getElementById('toastMessage');
  const toastIcon = document.getElementById('toastIcon');

  if (!toast || !toastMsg) return;

  if (toastTimer) clearTimeout(toastTimer);

  toastMsg.textContent = message;
  if (toastIcon) toastIcon.textContent = icon;

  toast.classList.add('show');

  toastTimer = setTimeout(() => {
    toast.classList.remove('show');
  }, 3500);
}
