// ============================================================
// catalog.js — рендер каталога, поиск, фильтр, сортировка,
// добавление в корзину, модалка товара, переход к заявке
// ============================================================

document.addEventListener('DOMContentLoaded', () => {
  const grid = document.getElementById('products-container');
  if (!grid || typeof products === 'undefined') return; // каталог есть не на всех страницах

  const searchInput = document.getElementById('search-input');
  const filterSelect = document.getElementById('filter-select');
  const sortSelect = document.getElementById('sort-select');
  const countEl = document.getElementById('products-count');
  const emptyState = document.getElementById('empty-state');
  const resetBtn = document.getElementById('reset-filters');

  // --- Модальное окно товара ---
  const productDialog = document.getElementById('product-dialog');
  const closeProductDialog = document.getElementById('close-product-dialog');
  const pdImg = document.getElementById('pd-img');
  const pdTitle = document.getElementById('pd-title');
  const pdSku = document.getElementById('pd-sku');
  const pdPrice = document.getElementById('pd-price');
  const pdDesc = document.getElementById('pd-desc');
  const pdOrderBtn = document.getElementById('pd-order-btn');

  // --- Модальное окно заявки ---
  const orderDialog = document.getElementById('order-dialog');
  const closeOrderDialog = document.getElementById('close-order-dialog');
  const orderProductInput = document.getElementById('order-product');

  let currentProduct = null;

  // ============================================================
  // 1. ФОРМАТИРОВАНИЕ ЦЕНЫ
  // ============================================================

  function formatPrice(value) {
    return new Intl.NumberFormat('ru-RU').format(value) + ' руб.';
  }

  // ============================================================
  // 2. РЕНДЕР КАРТОЧКИ ТОВАРА
  // ============================================================

  function createCard(product) {
    const card = document.createElement('article');
    card.className = 'product-card';

    const img = document.createElement('img');
    img.src = product.image;
    img.alt = product.alt || product.title; // описательный alt из data.js
    img.className = 'product-card__img';
    img.loading = 'lazy';

    const body = document.createElement('div');
    body.className = 'product-card__body';

    const title = document.createElement('h3');
    title.className = 'product-card__title';
    title.textContent = product.title;

    const desc = document.createElement('p');
    desc.className = 'product-card__desc';
    desc.textContent = product.desc;

    const price = document.createElement('p');
    price.className = 'product-card__price';
    price.textContent = formatPrice(product.price);

    // Кнопка добавления в корзину (как на главной)
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'btn btn--outline product-card__button';
    btn.textContent = 'В корзину';
    btn.setAttribute('aria-label', 'Добавить ' + product.title + ' в корзину');
    btn.addEventListener('click', (e) => {
      e.stopPropagation(); // чтобы клик не открыл модалку товара
      if (typeof window.addToCart === 'function') {
        window.addToCart(product);
      } else {
        console.error('cart.js не подключён — addToCart недоступна');
      }
    });

    body.appendChild(title);
    body.appendChild(desc);
    body.appendChild(price);
    body.appendChild(btn);

    card.appendChild(img);
    card.appendChild(body);

    // Клик по карточке (не по кнопке) открывает модалку товара
    card.addEventListener('click', () => openProductDialog(product));

    return card;
  }

  // ============================================================
  // 3. ФИЛЬТРАЦИЯ, ПОИСК И СОРТИРОВКА
  // ============================================================

  function getFilteredProducts() {
    let list = products.slice();

    const category = filterSelect ? filterSelect.value : 'all';
    if (category && category !== 'all') {
      list = list.filter(p => p.category === category);
    }

    const query = searchInput ? searchInput.value.trim().toLowerCase() : '';
    if (query) {
      list = list.filter(p =>
        p.title.toLowerCase().includes(query) ||
        (p.desc || '').toLowerCase().includes(query)
      );
    }

    const sort = sortSelect ? sortSelect.value : 'default';
    if (sort === 'price-asc') list.sort((a, b) => a.price - b.price);
    else if (sort === 'price-desc') list.sort((a, b) => b.price - a.price);
    else if (sort === 'name') list.sort((a, b) => a.title.localeCompare(b.title, 'ru'));

    return list;
  }

  function render() {
    const list = getFilteredProducts();

    grid.innerHTML = '';
    list.forEach(product => grid.appendChild(createCard(product)));

    if (countEl) {
      countEl.textContent = 'Найдено товаров: ' + list.length;
    }

    if (emptyState) {
      emptyState.hidden = list.length > 0;
    }
  }

  // ============================================================
  // 4. МОДАЛЬНОЕ ОКНО ТОВАРА
  // ============================================================

  function openProductDialog(product) {
    currentProduct = product;

    if (pdImg) {
      pdImg.src = product.image;
      pdImg.alt = product.alt || product.title;
    }
    if (pdTitle) pdTitle.textContent = product.title;
    if (pdSku) pdSku.textContent = 'Артикул: ' + (product.sku || 'PL-' + String(product.id).padStart(3, '0'));
    if (pdPrice) pdPrice.textContent = formatPrice(product.price);
    if (pdDesc) pdDesc.textContent = product.desc;

    if (productDialog && typeof productDialog.showModal === 'function') {
      productDialog.showModal();
    }
  }

  if (closeProductDialog) {
    closeProductDialog.addEventListener('click', () => {
      if (productDialog) productDialog.close();
    });
  }

  // «Оформить заявку» в модалке товара: подставляем товар и открываем форму
  if (pdOrderBtn) {
    pdOrderBtn.addEventListener('click', () => {
      if (orderProductInput && currentProduct) {
        orderProductInput.value = currentProduct.title;
        const interest = document.getElementById('order-interest');
        if (interest) interest.value = currentProduct.title;
      }
      if (productDialog) productDialog.close();
      if (orderDialog && typeof orderDialog.showModal === 'function') {
        orderDialog.showModal();
      }
    });
  }

  if (closeOrderDialog) {
    closeOrderDialog.addEventListener('click', () => {
      if (orderDialog) orderDialog.close();
    });
  }

  // ============================================================
  // 5. СОБЫТИЯ ФИЛЬТРОВ
  // ============================================================

  if (searchInput) searchInput.addEventListener('input', render);
  if (filterSelect) filterSelect.addEventListener('change', render);
  if (sortSelect) sortSelect.addEventListener('change', render);

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      if (searchInput) searchInput.value = '';
      if (filterSelect) filterSelect.value = 'all';
      if (sortSelect) sortSelect.value = 'default';
      render();
      if (searchInput) searchInput.focus();
    });
  }

  // Фильтр по хэшу из меню (#flowers, #succulents, #palms)
  function applyHashFilter() {
    if (!filterSelect) return;
    const hash = window.location.hash.replace('#', '');
    const valid = ['flowers', 'succulents', 'palms'];
    if (valid.includes(hash)) {
      filterSelect.value = hash;
    }
  }

  window.addEventListener('hashchange', () => {
    applyHashFilter();
    render();
  });

  // ============================================================
  // 6. СТАРТ
  // ============================================================

  applyHashFilter();
  render();
});
      // ... после создания img ...
      
      // Кнопка избранного
      const favBtn = document.createElement('button');
      favBtn.className = 'product-card__fav';
      favBtn.setAttribute('aria-label', 'Добавить в избранное');
      
      // Проверяем, есть ли товар в избранном
      let favorites = JSON.parse(localStorage.getItem('zelenydom_favs')) || [];
      if (favorites.includes(product.id)) {
        favBtn.classList.add('is-active');
        favBtn.innerHTML = '❤️'; // Закрашенное сердечко
      } else {
        favBtn.innerHTML = '🤍'; // Пустое сердечко
      }

      favBtn.addEventListener('click', (e) => {
        e.stopPropagation(); // Чтобы не открывалась модалка
        let favs = JSON.parse(localStorage.getItem('zelenydom_favs')) || [];
        
        if (favs.includes(product.id)) {
          favs = favs.filter(id => id !== product.id); // Удаляем
          favBtn.innerHTML = '🤍';
          favBtn.classList.remove('is-active');
        } else {
          favs.push(product.id); // Добавляем
          favBtn.innerHTML = '❤️';
          favBtn.classList.add('is-active');
        }
        localStorage.setItem('zelenydom_favs', JSON.stringify(favs));
      });

      // Не забудьте добавить favBtn в card (например, перед img)
      card.append(favBtn, img, body); 