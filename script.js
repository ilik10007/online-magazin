(function () {
const STORAGE_KEY = 'nova_wear_wishlist_v1';
let wishlist = loadWishlist();

// [CART] Хранилище корзины
const CART_KEY = 'nova_wear_cart_v1';
let cart = loadCart();

  // ============================================================
  // 1. ХРАНИЛИЩЕ ИЗБРАННОГО
  // ============================================================

  function loadWishlist() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      return [];
    }
  }

  function saveWishlist(list) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    } catch (e) {}
  }

  function isWished(name) {
    return wishlist.some(function (item) {
      return item.name === name;
    });
  }

  // [CART] Загрузка/сохранение корзины
  function loadCart() {
    try {
      const raw = localStorage.getItem(CART_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      return [];
    }
  }

  function saveCart(list) {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(list));
    } catch (e) {}
  }

  function parsePrice(text) {
    return parseInt(String(text).replace(/\D/g, ''), 10) || 0;
  }

  // [CART] Добавление товара в корзину
  function addToCart(product) {
    const existing = cart.find(function (i) {
      return i.name === product.name &&
             i.size === product.size &&
             i.color === product.color;
    });

    if (existing) {
      existing.qty += product.qty || 1;
    } else {
      cart.push({
        name: product.name,
        price: product.price,
        category: product.category || '',
        img: product.img || '',
        size: product.size || '',
        color: product.color || '',
        qty: product.qty || 1
      });
    }

    saveCart(cart);
    updateCounters();
    renderCart();
  }

  // ============================================================
  // 2. ДАННЫЕ ТОВАРА ИЗ КАРТОЧКИ
  // ============================================================

  function getProductData(card) {
    const name =
      card.querySelector('.product-name, .product-title, h3, h4')?.textContent.trim() ||
      card.getAttribute('data-name') ||
      'Товар';

    const price =
      card.querySelector('.product-price, .price')?.textContent.trim() ||
      card.getAttribute('data-price') ||
      '';

    const category =
      card.querySelector('.product-category, .category')?.textContent.trim() ||
      card.getAttribute('data-category') ||
      '';

    const imgEl = card.querySelector('img');
    const img = imgEl?.getAttribute('src') || card.getAttribute('data-img') || '';

    return { name, price, category, img };
  }

  // ============================================================
  // 3. ЗАПОЛНЕНИЕ СТРАНИЦЫ ТОВАРА
  // ============================================================

  function fillProductPage(data) {
    const page = document.getElementById('page-product');
    if (!page) return;

    // Фото
    const pageImg = page.querySelector('.product-gallery img') || page.querySelector('img');
    if (pageImg && data.img) {
      pageImg.src = data.img;
      pageImg.alt = data.name;
    }

    // Название
    const title = page.querySelector('h1');
    if (title) title.textContent = data.name;

    // Цена
    const priceEl = page.querySelector('.price-large, .product-price');
    if (priceEl) priceEl.textContent = data.price;

    // Бренд оставляем, категорию кладём в артикул/подпись
    const brand = page.querySelector('.product-info-detail > div:first-child');
    if (brand) brand.textContent = 'NOVA ESSENTIALS';

    // Описание
    const desc = page.querySelector('.description');
    if (desc) {
      desc.textContent =
        'Модель из коллекции NOVA WEAR. Лёгкая, комфортная и подходит для повседневных образов.';
    }

    // Артикул
    const article = page.querySelector('.article');
    if (article) {
      article.textContent =
        (data.category ? data.category + ' · ' : '') +
        'Артикул: NW-' + Math.floor(1000 + Math.random() * 9000) +
        ' · ★★★★★ (28 отзывов)';
    }

    // Запомнить текущий товар
    page.dataset.currentName = data.name;
    page.dataset.currentPrice = data.price;
    page.dataset.currentCategory = data.category || '';
    page.dataset.currentImg = data.img || '';

    // Кнопка избранного
    const wishBtn = page.querySelector('.wishlist-btn');
    if (wishBtn) {
      const active = isWished(data.name);
      wishBtn.textContent = active ? '♥ В избранном' : '♡ В избранное';
      wishBtn.style.background = active ? '#fce8e8' : '#f0f0f0';
    }
  }

  // ============================================================
  // 4. ПОКАЗ СТРАНИЦЫ
  // ============================================================

  function showPage(pageId) {
    document.querySelectorAll('.page').forEach(function (p) {
      p.classList.remove('active');
    });

    let target = document.getElementById('page-' + pageId);

    if (pageId === 'wishlist') {
      target = ensureWishlistPage();
    }

    if (target) {
      target.classList.add('active');
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });

    if (pageId === 'wishlist') {
      renderWishlist();
    }

    // [CART] При переходе в корзину — рендерим её из массива
    if (pageId === 'cart') {
      renderCart();
    }
  }

  // ============================================================
  // 5. СТРАНИЦА ИЗБРАННОГО
  // ============================================================

  function ensureWishlistPage() {
    let page = document.getElementById('page-wishlist');
    if (page) return page;

    page = document.createElement('main');
    page.id = 'page-wishlist';
    page.className = 'page';
    page.innerHTML =
      '<div class="container">' +
        '<div class="breadcrumbs" style="margin-top:24px;">' +
          '<a href="#" data-page="home">Главная</a> / Избранное' +
        '</div>' +
        '<h1 style="font-size:36px; margin-bottom:8px;">Избранное</h1>' +
        '<p style="color:#6b6b6b; margin-bottom:32px;">Товары, которые вы отметили сердечком</p>' +
        '<div id="wishlist-grid" class="product-grid"></div>' +
        '<div id="wishlist-empty" class="wishlist-empty" style="display:none;">' +
          '<p>В избранном пока ничего нет.</p>' +
          '<a href="#" class="btn" data-page="catalog">Перейти в каталог</a>' +
        '</div>' +
      '</div>';

    const footer = document.querySelector('footer');
    if (footer && footer.parentNode) {
      footer.parentNode.insertBefore(page, footer);
    } else {
      document.body.appendChild(page);
    }

    return page;
  }

  function renderWishlist() {
    const page = ensureWishlistPage();
    const grid = page.querySelector('#wishlist-grid');
    const empty = page.querySelector('#wishlist-empty');
    if (!grid || !empty) return;

    grid.innerHTML = '';

    if (wishlist.length === 0) {
      empty.style.display = 'block';
      return;
    }

    empty.style.display = 'none';

    wishlist.forEach(function (item) {
      const card = document.createElement('div');
      card.className = 'product-card';
      card.setAttribute('data-name', item.name);
      card.setAttribute('data-price', item.price);
      card.setAttribute('data-category', item.category || '');
      card.setAttribute('data-img', item.img || '');

      card.innerHTML =
        '<div class="image-placeholder">' +
          '<span class="wish-icon" title="Убрать из избранного">♥</span>' +
          '<img src="' + item.img + '" alt="' + item.name + '">' +
        '</div>' +
        '<div class="product-info">' +
          '<div class="product-category">' + (item.category || '') + '</div>' +
          '<div class="product-name">' + item.name + '</div>' +
          '<div class="product-price">' + item.price + '</div>' +
        '</div>';

      card.addEventListener('click', function (e) {
        if (e.target.closest('.wish-icon')) return;
        fillProductPage({
          name: item.name,
          price: item.price,
          category: item.category || '',
          img: item.img || ''
        });
        showPage('product');
      });

      card.querySelector('.wish-icon').addEventListener('click', function (e) {
        e.stopPropagation();
        wishlist = wishlist.filter(function (i) {
          return i.name !== item.name;
        });
        saveWishlist(wishlist);
        updateCounters();
        renderWishlist();
        syncIcons();
      });

      grid.appendChild(card);
    });
  }

  // ============================================================
  // 6. СИНХРОНИЗАЦИЯ СЕРДЕЧЕК
  // ============================================================

  function getAllWishIcons() {
    return Array.from(document.querySelectorAll('.wish-icon, [data-wish]'));
  }

  function getCardForIcon(icon) {
    return icon.closest('.product-card, .card, [data-product]') || icon.parentElement;
  }

  function syncIcons() {
    getAllWishIcons().forEach(function (icon) {
      if (icon.closest('#wishlist-grid')) return;

      const card = getCardForIcon(icon);
      if (!card) return;

      const data = getProductData(card);
      const active = isWished(data.name);

      icon.textContent = active ? '♥' : '♡';
      icon.style.color = active ? '#d9534f' : '';
    });
  }

  function updateCounters() {
    document.querySelectorAll('.wishlist-count, [data-wishlist-count]').forEach(function (el) {
      el.textContent = wishlist.length;
    });

    // [CART] Счётчик товаров в корзине (если есть в разметке)
    document.querySelectorAll('.cart-count, [data-cart-count]').forEach(function (el) {
      el.textContent = cart.reduce(function (s, i) { return s + (i.qty || 1); }, 0);
    });
  }

  // ============================================================
  // 7. ОБРАБОТЧИКИ КЛИКОВ
  // ============================================================

  // Клик по сердечку в карточке товара (фаза захвата, чтобы не уйти на товар)
  document.addEventListener('click', function (e) {
    const icon = e.target.closest('.wish-icon, [data-wish]');
    if (!icon) return;
    if (icon.closest('#wishlist-grid')) return;

    const card = getCardForIcon(icon);
    if (!card) return;

    e.preventDefault();
    e.stopPropagation();

    const data = getProductData(card);

    if (isWished(data.name)) {
      wishlist = wishlist.filter(function (i) {
        return i.name !== data.name;
      });
    } else {
      wishlist.push(data);
    }

    saveWishlist(wishlist);
    updateCounters();
    syncIcons();
    renderWishlist();
  }, true);

  // Клик по карточке товара — открыть страницу товара с его данными
  document.addEventListener('click', function (e) {
    if (e.target.closest('.wish-icon, [data-wish]')) return;

    const card = e.target.closest('.product-card');
    if (!card) return;
    if (card.closest('#wishlist-grid')) return;
    if (!card.hasAttribute('data-page')) return;

    e.preventDefault();
    e.stopImmediatePropagation();

    const data = getProductData(card);
    console.log('CARD CLICK:', data);
    fillProductPage(data);
    showPage('product');
  }, true);

  // Кнопка "В избранное" в карточке товара
  document.addEventListener('click', function (e) {
    const btn = e.target.closest('.wishlist-btn');
    if (!btn) return;

    e.preventDefault();
    e.stopPropagation();

    const page = document.getElementById('page-product');
    const name =
      page?.dataset.currentName ||
      page?.querySelector('h1')?.textContent.trim() ||
      'Товар';
    const price =
      page?.dataset.currentPrice ||
      page?.querySelector('.price-large')?.textContent.trim() ||
      '';
    const category = page?.dataset.currentCategory || 'NOVA ESSENTIALS';
    const img =
      page?.dataset.currentImg ||
      page?.querySelector('.product-gallery img')?.getAttribute('src') ||
      '';

    if (isWished(name)) {
      wishlist = wishlist.filter(function (i) {
        return i.name !== name;
      });
      btn.textContent = '♡ В избранное';
      btn.style.background = '#f0f0f0';
    } else {
      wishlist.push({ name, price, category, img });
      btn.textContent = '♥ В избранном';
      btn.style.background = '#fce8e8';
    }

    saveWishlist(wishlist);
    updateCounters();
    syncIcons();
    renderWishlist();
  }, true);

  // [CART] Кнопка "Добавить в корзину" на странице товара
  document.addEventListener('click', function (e) {
    const btn = e.target.closest('.add-to-cart .btn');
    if (!btn) return;

    e.preventDefault();
    e.stopImmediatePropagation();

    const page = document.getElementById('page-product');

    const name =
      page?.dataset.currentName ||
      page?.querySelector('h1')?.textContent.trim() ||
      'Товар';
    const price =
      page?.dataset.currentPrice ||
      page?.querySelector('.price-large')?.textContent.trim() ||
      '';
    const category = page?.dataset.currentCategory || '';
    const img =
      page?.dataset.currentImg ||
      page?.querySelector('.product-gallery img')?.getAttribute('src') ||
      '';

    // Выбранный размер
    const sizeEl = page?.querySelector('.size-block span.selected');
    const size = sizeEl ? sizeEl.textContent.trim() : '';

    // Выбранный цвет (или первый по умолчанию)
    const colorEl =
      page?.querySelector('.color-block span.selected') ||
      page?.querySelector('.color-block span');
    const color = colorEl ? colorEl.textContent.trim() : '';

    // Количество
    const qtyEl = page?.querySelector('.quantity-selector span');
    const qty = qtyEl ? parseInt(qtyEl.textContent, 10) || 1 : 1;

    addToCart({ name, price, category, img, size, color, qty });

    showPage('cart');
  }, true);

  // Переходы (кнопки, ссылки), кроме карточек товара
  document.addEventListener('click', function (e) {
    const trigger = e.target.closest('[data-page]');
    if (!trigger) return;
    if (e.target.closest('.wish-icon, [data-wish]')) return;
    if (trigger.classList.contains('product-card')) return;
    if (trigger.closest('.product-card')) return;

    e.preventDefault();
    showPage(trigger.getAttribute('data-page'));
  });

  // ============================================================
  // 8. КОРЗИНА: РЕНДЕР, КОЛИЧЕСТВО, УДАЛЕНИЕ, ПЕРЕСЧЁТ
  // ============================================================

  // [CART] Рендер корзины из массива
  function renderCart() {
    const wrap = document.getElementById('cart-items');
    if (!wrap) return;

    wrap.innerHTML = '';

    if (cart.length === 0) {
      wrap.innerHTML =
        '<p style="color:#6b6b6b; padding:24px 0;">Корзина пуста.</p>';
      updateCartSummary();
      return;
    }

    cart.forEach(function (item, index) {
      const row = document.createElement('div');
      row.className = 'cart-item';
      row.dataset.index = index;

      const meta = [item.color, item.size ? 'Размер ' + item.size : '']
        .filter(Boolean).join(' · ');

      row.innerHTML =
        '<div class="cart-item-image">' +
          (item.img ? '<img src="' + item.img + '" alt="' + item.name + '">' : '') +
        '</div>' +
        '<div class="cart-item-info">' +
          '<h4>' + item.name + '</h4>' +
          '<p>' + meta + '</p>' +
        '</div>' +
        '<div class="cart-item-actions">' +
          '<div class="quantity-selector">' +
            '<button>−</button><span>' + item.qty + '</span><button>+</button>' +
          '</div>' +
          '<div class="cart-item-price">' + item.price + '</div>' +
          '<button class="remove-link">Удалить</button>' +
        '</div>';

      wrap.appendChild(row);
    });

    updateCartSummary();
  }

  // [CART] Изменение количества в корзине
  document.addEventListener('click', function (e) {
    const btn = e.target.closest('#page-cart .quantity-selector button');
    if (!btn) return;

    const row = btn.closest('.cart-item');
    const index = parseInt(row.dataset.index, 10);
    const item = cart[index];
    if (!item) return;

    const action = btn.textContent.trim();
    if (action === '−') item.qty = Math.max(1, item.qty - 1);
    else if (action === '+') item.qty += 1;

    saveCart(cart);
    renderCart();
  });

  // [CART] Удаление товара из корзины
  document.addEventListener('click', function (e) {
    const btn = e.target.closest('#page-cart .remove-link');
    if (!btn) return;
    e.preventDefault();

    const row = btn.closest('.cart-item');
    const index = parseInt(row.dataset.index, 10);
    if (isNaN(index)) return;

    cart.splice(index, 1);
    saveCart(cart);
    updateCounters();
    renderCart();
  });

  // [CART] Пересчёт итогов по массиву cart
  function updateCartSummary() {
    const countLabel = document.getElementById('cart-count-label');
    const subtotalEl = document.getElementById('cart-subtotal');
    const totalEl = document.getElementById('cart-total');

    let total = 0;
    let count = 0;

    cart.forEach(function (item) {
      total += parsePrice(item.price) * (item.qty || 1);
      count += (item.qty || 1);
    });

    if (countLabel) countLabel.textContent = 'Товары (' + count + ')';
    if (subtotalEl) subtotalEl.textContent = total.toLocaleString('ru-RU') + ' ₽';
    if (totalEl) totalEl.textContent = total.toLocaleString('ru-RU') + ' ₽';
  }

  // ============================================================
  // 9. ПРОЧЕЕ: РАЗМЕРЫ, ФИЛЬТРЫ, ПРОМОКОД, ДЕМО-КНОПКИ
  // ============================================================

  // Выбор размера в карточке товара
  document.addEventListener('click', function (e) {
    const sizeBtn = e.target.closest('.size-buttons span');
    if (!sizeBtn) return;

    const isColor =
      sizeBtn.closest('.size-buttons') &&
      sizeBtn.parentElement.previousElementSibling &&
      sizeBtn.parentElement.previousElementSibling.textContent.includes('ЦВЕТ');
    if (isColor) return;

    const parent = sizeBtn.closest('.size-buttons');
    parent.querySelectorAll('span').forEach(function (s) {
      s.classList.remove('selected');
      s.style.background = '';
      s.style.borderColor = '';
    });

    sizeBtn.classList.add('selected');
  });

  // Выбор размера в фильтрах
  document.addEventListener('click', function (e) {
    const sizeBtn = e.target.closest('.size-list span');
    if (!sizeBtn) return;

    sizeBtn.classList.toggle('selected');
  });

  // Применить фильтры — демо
  document.addEventListener('click', function (e) {
    const btn = e.target.closest('.filter-sidebar .btn');
    if (!btn) return;
    e.preventDefault();
    alert('Фильтры применены (демо)');
  });

  // Промокод — демо
  document.addEventListener('click', function (e) {
    const btn = e.target.closest('.promo-input button');
    if (!btn) return;
    e.preventDefault();

    const input = btn.closest('.promo-input').querySelector('input');
    if (input && input.value.trim()) {
      alert('Промокод "' + input.value.trim() + '" применён (демо)');
    } else {
      alert('Введите промокод');
    }
  });

  // Перейти к оформлению — демо
  document.addEventListener('click', function (e) {
    const btn = e.target.closest('.contact-form .btn');
    if (!btn) return;
    e.preventDefault();
    alert('Переход к оформлению заказа (демо-экран)');
  });

  // ============================================================
  // 10. ПОИСК ТОВАРОВ
  // ============================================================

  const searchInput = document.querySelector('.search-bar input');

  function getSearchableCards() {
    // Ищем карточки в каталоге и на главной (вне избранного)
    return Array.from(
      document.querySelectorAll('#page-catalog .product-card, #page-home .product-card')
    ).filter(function (card) {
      return !card.closest('#wishlist-grid');
    });
  }

  function applySearch(query) {
    const q = (query || '').trim().toLowerCase();
    const cards = getSearchableCards();

    let visible = 0;

    cards.forEach(function (card) {
      const name = (card.querySelector('.product-name')?.textContent || '').toLowerCase();
      const category = (card.querySelector('.product-category')?.textContent || '').toLowerCase();

      const match = !q || name.includes(q) || category.includes(q);

      card.style.display = match ? '' : 'none';
      if (match) visible++;
    });

    // Сообщение "ничего не найдено" в каталоге
    let emptyMsg = document.getElementById('search-empty');
    const catalogGrid = document.querySelector('#page-catalog .product-grid');

    if (catalogGrid) {
      if (!emptyMsg) {
        emptyMsg = document.createElement('div');
        emptyMsg.id = 'search-empty';
        emptyMsg.style.cssText =
          'display:none; padding:40px 0; color:#6b6b6b; font-size:16px; text-align:center;';
        emptyMsg.textContent = 'Ничего не найдено. Попробуйте изменить запрос.';
        catalogGrid.parentNode.insertBefore(emptyMsg, catalogGrid.nextSibling);
      }

      emptyMsg.style.display = (q && visible === 0) ? 'block' : 'none';
    }

    // Обновляем счётчик "Показано N товаров" в каталоге
    const countEl = document.querySelector('#page-catalog .catalog-controls span:first-child');
    if (countEl) {
      countEl.textContent = 'Показано ' + visible + ' товаров';
    }
  }

  function handleSearch() {
    if (!searchInput) return;

    const q = searchInput.value.trim();

    // Если ввели запрос — уходим в каталог
    if (q) {
      showPage('catalog');
    }

    applySearch(q);
  }

  if (searchInput) {
    let searchTimer = null;

    searchInput.addEventListener('input', function () {
      clearTimeout(searchTimer);
      searchTimer = setTimeout(handleSearch, 200);
    });

    searchInput.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') {
        e.preventDefault();
        clearTimeout(searchTimer);
        handleSearch();
      }
    });
  }

  // ============================================================
  // 11. ИНИЦИАЛИЗАЦИЯ
  // ============================================================

  function init() {
    updateCounters();
    syncIcons();
    renderWishlist();
    renderCart();      // [CART]
    showPage('home');
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();