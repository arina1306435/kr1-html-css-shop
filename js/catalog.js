document.addEventListener('DOMContentLoaded', () => {
  const container = document.getElementById('products-container');
  if (!container) return;

  const searchInput = document.getElementById('search-input');
  const filterSelect = document.getElementById('filter-select');
  const sortSelect = document.getElementById('sort-select');
  const countDisplay = document.getElementById('products-count');
  const emptyState = document.getElementById('empty-state');
  const paginationContainer = document.getElementById('pagination'); // Новый контейнер
  
  const formatPrice = (price) => price.toLocaleString('ru-RU') + ' ₽';

  let currentProducts = [];
  
  // === НОВЫЕ ПЕРЕМЕННЫЕ ДЛЯ ПАГИНАЦИИ ===
  let currentPage = 1;
  const itemsPerPage = 6; 

  async function loadProducts() {
    try {
      const response = await fetch('http://localhost:8080/api/products');
      if (!response.ok) throw new Error('Сервер не ответил');
      currentProducts = await response.json();
      console.log("Данные загружены с Go-сервера");
    } catch (error) {
      console.log("Go-сервер не найден. Используем локальный data.js");
      currentProducts = typeof products !== 'undefined' ? products : [];
    }
    updateCatalog(); 
  }

  function renderProducts(items) {
    container.innerHTML = ''; 
    
    if (items.length === 0) {
      emptyState.hidden = false;
      countDisplay.textContent = 'Найдено товаров: 0';
      return;
    } else {
      emptyState.hidden = true;
    }

    countDisplay.textContent = `Найдено товаров: ${items.length}`;

    let favorites = JSON.parse(localStorage.getItem('zelenydom_favs')) || [];

    items.forEach(product => {
      const card = document.createElement('article');
      card.className = 'product-card';

      // Сердечко
      const favBtn = document.createElement('button');
      favBtn.className = 'product-card__fav';
      favBtn.setAttribute('aria-label', 'Добавить в избранное');
      if (favorites.includes(product.id)) {
        favBtn.innerHTML = '❤️';
        favBtn.classList.add('is-active');
      } else {
        favBtn.innerHTML = '🤍';
      }

      favBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        let favs = JSON.parse(localStorage.getItem('zelenydom_favs')) || [];
        if (favs.includes(product.id)) {
          favs = favs.filter(id => id !== product.id);
          favBtn.innerHTML = '🤍';
          favBtn.classList.remove('is-active');
        } else {
          favs.push(product.id);
          favBtn.innerHTML = '❤️';
          favBtn.classList.add('is-active');
        }
        localStorage.setItem('zelenydom_favs', JSON.stringify(favs));
      });

      const img = document.createElement('img');
      img.src = product.image;
      img.alt = product.title;
      img.className = 'product-card__img';
      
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

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn btn--outline add-to-cart-btn';
      btn.textContent = product.isAvailable !== false ? 'В корзину' : 'Нет в наличии';
      if (product.isAvailable === false) btn.disabled = true;

      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (window.addToCart) window.addToCart(product);
      });

      body.append(title, desc, price, btn);
      card.append(favBtn, img, body);
      container.append(card);
    });
  }

  // === ЛОГИКА ПАГИНАЦИИ И ФИЛЬТРАЦИИ ===
  function updateCatalog() {
    let filtered = [...currentProducts];

    // Поиск
    if (searchInput && searchInput.value) {
      const query = searchInput.value.toLowerCase();
      filtered = filtered.filter(p => p.title.toLowerCase().includes(query));
    }

    // Фильтр
    if (filterSelect && filterSelect.value !== 'all') {
      filtered = filtered.filter(p => p.category === filterSelect.value);
    }

    if (sortSelect) {
      if (sortSelect.value === 'price-asc') {
        filtered.sort((a, b) => a.price - b.price);
      } else if (sortSelect.value === 'price-desc') {
        filtered.sort((a, b) => b.price - a.price);
      } else if (sortSelect.value === 'name') {
        filtered.sort((a, b) => a.title.localeCompare(b.title));
      }
    }

    currentPage = 1; 

    renderPagination(filtered);
    renderCurrentPage(filtered);
  }

  function renderPagination(filteredItems) {
    if (!paginationContainer) return;
    paginationContainer.innerHTML = '';
    
    const totalPages = Math.ceil(filteredItems.length / itemsPerPage);
    
    if (totalPages <= 1) return; // Если страниц меньше 2, кнопки не нужны

    const prevBtn = document.createElement('button');
    prevBtn.className = 'pagination__btn';
    prevBtn.textContent = '‹';
    prevBtn.disabled = currentPage === 1;
    prevBtn.addEventListener('click', () => {
      if (currentPage > 1) {
        currentPage--;
        renderPagination(filteredItems);
        renderCurrentPage(filteredItems);
      }
    });
    paginationContainer.appendChild(prevBtn);

    // Кнопки с номерами страниц
    for (let i = 1; i <= totalPages; i++) {
      const btn = document.createElement('button');
      btn.className = `pagination__btn ${i === currentPage ? 'is-active' : ''}`;
      btn.textContent = i;
      btn.addEventListener('click', () => {
        currentPage = i;
        renderPagination(filteredItems);
        renderCurrentPage(filteredItems);
      });
      paginationContainer.appendChild(btn);
    }

    // Кнопка "Вперед"
    const nextBtn = document.createElement('button');
    nextBtn.className = 'pagination__btn';
    nextBtn.textContent = '›';
    nextBtn.disabled = currentPage === totalPages;
    nextBtn.addEventListener('click', () => {
      if (currentPage < totalPages) {
        currentPage++;
        renderPagination(filteredItems);
        renderCurrentPage(filteredItems);
      }
    });
    paginationContainer.appendChild(nextBtn);
  }

  // Функция отрисовки товаров только для текущей страницы
  function renderCurrentPage(filteredItems) {
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const pageItems = filteredItems.slice(startIndex, endIndex);
    
    renderProducts(pageItems);
  }

  if (searchInput) searchInput.addEventListener('input', updateCatalog);
  if (filterSelect) filterSelect.addEventListener('change', updateCatalog);
  if (sortSelect) sortSelect.addEventListener('change', updateCatalog);

  loadProducts();
});