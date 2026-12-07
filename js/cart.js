document.addEventListener('DOMContentLoaded', () => {
  // === 1. СОСТОЯНИЕ КОРЗИНЫ ===
  let cart = JSON.parse(localStorage.getItem('zelenydom_cart')) || [];
  let currentDiscount = 0; // Скидка в процентах

  const cartCountEl = document.getElementById('cart-count');
  const cartContainer = document.getElementById('cart-items-container');
  const cartTotalEl = document.getElementById('cart-total-price');
  
  const openBtn = document.getElementById('open-cart');
  const closeBtn = document.getElementById('close-cart');
  const overlay = document.getElementById('cart-overlay');
  const sidebar = document.getElementById('cart-sidebar');

  // === 2. ОТКРЫТИЕ/ЗАКРЫТИЕ КОРЗИНЫ ===
  function toggleCart() {
    if (sidebar) sidebar.classList.toggle('is-active');
    if (overlay) overlay.classList.toggle('is-active');
  }

  if (openBtn) openBtn.addEventListener('click', toggleCart);
  if (closeBtn) closeBtn.addEventListener('click', toggleCart);
  if (overlay) overlay.addEventListener('click', toggleCart);

  // === 3. СОХРАНЕНИЕ И ОТРИСОВКА ===
  function saveCart() {
    localStorage.setItem('zelenydom_cart', JSON.stringify(cart));
    renderCart();
  }

  function updateCount() {
    if (cartCountEl) {
      const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
      cartCountEl.textContent = totalItems;
    }
  }

  function renderCart() {
    if (!cartContainer) return;
    cartContainer.innerHTML = '';
    
    if (cart.length === 0) {
      cartContainer.innerHTML = '<p class="cart-empty">Ваша корзина пуста</p>';
      if (cartTotalEl) cartTotalEl.textContent = '0 ₽';
      updateCount();
      return;
    }

    // === ИСПОЛЬЗОВАНИЕ REDUCE ДЛЯ ПОДСЧЕТА СУММЫ ===
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const discountAmount = subtotal * (currentDiscount / 100);
    const totalPrice = subtotal - discountAmount;

    cart.forEach((item, index) => {
      const div = document.createElement('div');
      div.className = 'cart-item';
      
      const img = document.createElement('img');
      img.src = item.image;
      img.alt = item.title;
      img.className = 'cart-item__img';

      const info = document.createElement('div');
      info.className = 'cart-item__info';

      const title = document.createElement('h4');
      title.className = 'cart-item__title';
      title.textContent = item.title;

      const price = document.createElement('p');
      price.className = 'cart-item__price';
      price.textContent = item.price.toLocaleString('ru-RU') + ' ₽';

      const controls = document.createElement('div');
      controls.className = 'cart-item__controls';

      const minusBtn = document.createElement('button');
      minusBtn.textContent = '-';
      minusBtn.className = 'minus-btn';
      minusBtn.setAttribute('data-index', index);

      const qtySpan = document.createElement('span');
      qtySpan.textContent = item.quantity;

      const plusBtn = document.createElement('button');
      plusBtn.textContent = '+';
      plusBtn.className = 'plus-btn';
      plusBtn.setAttribute('data-index', index);

      const removeBtn = document.createElement('button');
      removeBtn.textContent = 'Удалить';
      removeBtn.className = 'cart-item__remove';
      removeBtn.setAttribute('data-index', index);

      controls.append(minusBtn, qtySpan, plusBtn, removeBtn);
      info.append(title, price, controls);
      div.append(img, info);
      cartContainer.appendChild(div);
    });

    if (cartTotalEl) {
      if (currentDiscount > 0) {
        cartTotalEl.textContent = `${totalPrice.toLocaleString('ru-RU')} ₽ (скидка ${currentDiscount}%)`;
      } else {
        cartTotalEl.textContent = totalPrice.toLocaleString('ru-RU') + ' ₽';
      }
    }
    
    updateCount();

    // Обработчики кнопок +/-
    document.querySelectorAll('.plus-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const idx = e.target.getAttribute('data-index');
        cart[idx].quantity += 1;
        saveCart();
      });
    });

    document.querySelectorAll('.minus-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const idx = e.target.getAttribute('data-index');
        if (cart[idx].quantity > 1) {
          cart[idx].quantity -= 1;
        } else {
          cart.splice(idx, 1);
        }
        saveCart();
      });
    });

    document.querySelectorAll('.cart-item__remove').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const idx = e.target.getAttribute('data-index');
        cart.splice(idx, 1);
        saveCart();
      });
    });
  }

  // === 4. ДОБАВЛЕНИЕ В КОРЗИНУ ===
  window.addToCart = function(product) {
    const existingItem = cart.find(item => item.id === product.id);
    
    if (existingItem) {
      existingItem.quantity += 1;
    } else {
      cart.push({
        id: product.id,
        title: product.title,
        price: product.price,
        image: product.image,
        quantity: 1
      });
    }
    
    saveCart();
    if (sidebar && !sidebar.classList.contains('is-active')) {
      toggleCart();
    }
  };

  // === 5. ЛОГИКА ПРОМОКОДА ===
  const applyPromoBtn = document.getElementById('apply-promo');
  if (applyPromoBtn) {
    const newBtn = applyPromoBtn.cloneNode(true);
    applyPromoBtn.parentNode.replaceChild(newBtn, applyPromoBtn);
    
    newBtn.addEventListener('click', () => {
      const promoInput = document.getElementById('promo-input').value.trim().toUpperCase();
      const promoMsg = document.getElementById('promo-message');
      
      if (promoInput === 'GREEN10') {
        currentDiscount = 10;
        if (promoMsg) { promoMsg.textContent = 'Промокод применен! Скидка 10%'; promoMsg.style.color = 'green'; }
      } else {
        currentDiscount = 0;
        if (promoMsg) { promoMsg.textContent = 'Неверный промокод'; promoMsg.style.color = 'red'; }
      }
      renderCart(); 
    });
  }

  // === 6. ОФОРМЛЕНИЕ ЗАКАЗА  ===
  const checkoutBtn = document.getElementById('checkout-btn');
  if (checkoutBtn) {
    checkoutBtn.addEventListener('click', async () => {
      if (cart.length === 0) return;

      const orderData = {
        items: cart,
        total: cart.reduce((sum, item) => sum + (item.price * item.quantity), 0)
      };

      try {
        const response = await fetch('http://localhost:8080/api/order', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(orderData)
        });

        if (response.ok) {
          console.log("Заказ успешно отправлен на сервер");
          alert("Заказ оформлен! (Сервер Go получил данные)");
        } else {
          throw new Error('Ошибка сервера');
        }
      } catch (error) {
        console.log("Go-сервер не найден. Имитация отправки заказа.");
        alert("Заказ оформлен! (Локально)");
      }

      cart = [];
      currentDiscount = 0; 
      saveCart();
      toggleCart(); 
    });
  }

  // Инициализация
  renderCart();
});