document.addEventListener('DOMContentLoaded', () => {
  
  // === 1. КНОПКА НАВЕРХ ===
  const scrollTopBtn = document.getElementById('scrollTop');
  if (scrollTopBtn) {
    window.addEventListener('scroll', () => {
      if (window.scrollY > 300) scrollTopBtn.classList.add('show');
      else scrollTopBtn.classList.remove('show');
    });
    scrollTopBtn.addEventListener('click', (e) => {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // === 2. МЕНЮ (ВЫПАДАЮЩЕЕ) ===
  const dropdownItems = document.querySelectorAll('.site-nav__item--dropdown');
  dropdownItems.forEach((item) => {
    const trigger = item.querySelector('.site-nav__link--dropdown');
    if (!trigger) return;
    trigger.addEventListener('click', (e) => {
      if (window.innerWidth <= 768) {
        e.preventDefault();
        const isOpen = item.classList.toggle('is-open');
        trigger.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
      }
    });
  });

  // === 3. СЛАЙДЕР (на главной) ===
  const track = document.getElementById('slider-track');
  const dotsContainer = document.getElementById('slider-dots');
  if (track && dotsContainer) {
    const slides = Array.from(track.children);
    let currentIndex = 0;
    let slidesPerView = 3;
    
    const updateSlidesPerView = () => {
      if (window.innerWidth <= 576) slidesPerView = 1;
      else if (window.innerWidth <= 992) slidesPerView = 2;
      else slidesPerView = 3;
    };
    
    const maxIndex = () => Math.max(0, slides.length - slidesPerView);
    
    const renderDots = () => {
      dotsContainer.innerHTML = '';
      for (let i = 0; i <= maxIndex(); i++) {
        const dot = document.createElement('button');
        dot.className = 'slider__dot' + (i === currentIndex ? ' is-active' : '');
        dot.type = 'button';
        dot.setAttribute('aria-label', `Перейти к слайду ${i + 1}`); 
        dot.addEventListener('click', () => goTo(i));
        dotsContainer.appendChild(dot);
      }
    };
    
    const goTo = (index) => {
      currentIndex = Math.max(0, Math.min(index, maxIndex()));
      const slideWidth = slides[0].getBoundingClientRect().width;
      const gap = parseInt(getComputedStyle(track).gap) || 0;
      track.style.transform = `translateX(-${(slideWidth + gap) * currentIndex}px)`;
      renderDots();
    };
    
    const next = () => goTo(currentIndex >= maxIndex() ? 0 : currentIndex + 1);
    const prev = () => goTo(currentIndex <= 0 ? maxIndex() : currentIndex - 1);
    
    document.querySelector('.slider__arrow--next')?.addEventListener('click', next);
    document.querySelector('.slider__arrow--prev')?.addEventListener('click', prev);
    
    let autoTimer = setInterval(next, 5000);
    const sliderEl = document.getElementById('popular-slider');
    sliderEl?.addEventListener('mouseenter', () => clearInterval(autoTimer));
    sliderEl?.addEventListener('mouseleave', () => { autoTimer = setInterval(next, 5000); });
    
    window.addEventListener('resize', () => { updateSlidesPerView(); goTo(0); });
    updateSlidesPerView();
    renderDots();
  }

  // === 4. МОДАЛЬНЫЕ ОКНА (ТОВАР, ЗАЯВКА, УСПЕХ) ===
  const productDialog = document.getElementById('product-dialog');
  const orderDialog = document.getElementById('order-dialog');
  const successDialog = document.getElementById('success-dialog');
  
  // Обработка кнопок "Подробнее" в каталоге (генерируются в catalog.js)
  // Мы делегируем событие на document, чтобы ловить динамические элементы
  document.addEventListener('click', (e) => {
    if (e.target.closest('.product-card__more-btn')) {
        const card = e.target.closest('.product-card');
        // Данные можно взять из карточки (если catalog.js их туда положил)
        // или из глобального массива products по ID.
        // Для простоты покажем заглушку, так как основная логика в catalog.js
    }
  });

  // Закрытие модалок
  document.getElementById('close-product-dialog')?.addEventListener('click', () => productDialog?.close());
  document.getElementById('close-order-dialog')?.addEventListener('click', () => orderDialog?.close());
  document.getElementById('close-success-dialog')?.addEventListener('click', () => successDialog?.close());
  document.getElementById('close-success-btn')?.addEventListener('click', () => successDialog?.close());
  
  // Кнопка "Оформить заявку" внутри окна товара
  document.getElementById('pd-order-btn')?.addEventListener('click', () => {
    if (productDialog) productDialog.close();
    if (orderDialog) orderDialog.showModal();
  });

  // Валидация формы заявки (модалка)
  const form = document.getElementById('order-form');
  if (form) {
    const nameInput = document.getElementById('order-name');
    const phoneInput = document.getElementById('order-phone');
    const consentInput = document.getElementById('order-consent');

    if (phoneInput) {
      phoneInput.addEventListener('input', (e) => {
        let digits = e.target.value.replace(/\D/g, '');
        if (digits.startsWith('8')) digits = '7' + digits.slice(1);
        if (!digits.startsWith('7')) digits = '7' + digits;
        let formatted = '+7';
        if (digits.length > 1) formatted += ' (' + digits.slice(1, 4);
        if (digits.length >= 4) formatted += ') ' + digits.slice(4, 7);
        if (digits.length >= 7) formatted += '-' + digits.slice(7, 9);
        if (digits.length >= 9) formatted += '-' + digits.slice(9, 11);
        e.target.value = formatted;
        e.target.removeAttribute('aria-invalid');
      });
    }
    
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      let isValid = true;
      if (nameInput && nameInput.value.trim().length < 2) { nameInput.setAttribute('aria-invalid', 'true'); isValid = false; }
      if (phoneInput && phoneInput.value.replace(/\D/g, '').length < 11) { phoneInput.setAttribute('aria-invalid', 'true'); isValid = false; }
      if (consentInput && !consentInput.checked) { consentInput.closest('.order-form__checkbox')?.setAttribute('aria-invalid', 'true'); isValid = false; }
      if (!isValid) return;

      if (orderDialog) orderDialog.close();
      form.reset();
      if (successDialog) successDialog.showModal();
    });
  }

  // === 5. ВИДЖЕТ ЧАТА ===
  const toggleChatBtn = document.getElementById('toggle-chat');
  const closeChatBtn = document.getElementById('close-chat');
  const chatWindow = document.getElementById('chat-window');
  const chatForm = document.getElementById('chat-form');
  const chatMessages = document.getElementById('chat-messages');
  const chatChips = document.getElementById('chat-chips');

  if (toggleChatBtn && chatWindow) {
    toggleChatBtn.addEventListener('click', () => chatWindow.classList.toggle('is-active'));
  }
  if (closeChatBtn) {
    closeChatBtn.addEventListener('click', () => chatWindow.classList.remove('is-active'));
  }

  const addMessage = (text, sender = 'bot') => {
    const msg = document.createElement('div');
    msg.className = `chat-widget__message ${sender}-message`;
    msg.textContent = text;
    chatMessages.appendChild(msg);
    chatMessages.scrollTop = chatMessages.scrollHeight;
  };

  // Скрипт чата
  const chatScript = {
    start: [
      { text: "Как оформить заказ?", next: "order" },
      { text: "Доставка", next: "delivery" },
      { text: "Возврат", next: "return" },
      { text: "Контакты", next: "contacts" }
    ],
    order: [ { text: "Способы оплаты", next: "payment" }, { text: "В начало", next: "start" } ],
    delivery: [ { text: "Сколько стоит?", next: "delivery_price" }, { text: "Есть ли самовывоз?", next: "pickup" }, { text: "В начало", next: "start" } ],
    return: [ { text: "Условия возврата", next: "return_rules" }, { text: "В начало", next: "start" } ],
    contacts: [ { text: "Адрес оранжереи", next: "address" }, { text: "В начало", next: "start" } ],
    payment: [ { text: "В начало", next: "start" } ],
    delivery_price: [ { text: "В начало", next: "start" } ]
  };

  const botAnswers = {
    order: "Выберите растение и нажмите «В корзину» или «Оформить заявку».",
    delivery: "По Москве — 1–2 дня, по России — СДЭК/Почта.",
    return: "Гарантия 14 дней.",
    contacts: "Москва, ул. Ботаническая, 10.",
    payment: "Картой, СБП, наличными.",
    delivery_price: "По Москве — 390 ₽, бесплатно от 5000 ₽.",
    pickup: "Да, самовывоз из оранжереи.",
    return_rules: "Пришлите фото, заменим.",
    address: "📍 г. Москва, ул. Ботаническая, д. 10."
  };

  const renderChips = (step) => {
    if (!chatChips) return;
    chatChips.innerHTML = ''; 
    const options = chatScript[step] || chatScript.start;

    options.forEach(opt => {
      const btn = document.createElement('button');
      btn.className = 'chat-chip';
      btn.textContent = opt.text;
      btn.addEventListener('click', () => {
        chatChips.innerHTML = ''; 
        addMessage(opt.text, 'user');
        setTimeout(() => {
          const answer = botAnswers[opt.next];
          if (answer) addMessage(answer, 'bot');
          if (chatScript[opt.next]) renderChips(opt.next);
          else renderChips('start');
        }, 800);
      });
      chatChips.appendChild(btn);
    });
  };

  if (chatMessages && chatChips) {
    chatMessages.innerHTML = '<div class="chat-widget__message">Привет! Я Анна, флорист. Чем могу помочь?</div>';
    renderChips('start');
  }

  if (chatForm) {
    chatForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const input = chatForm.querySelector('.chat-widget__input');
      const text = input.value.trim();
      if (!text) return;
      addMessage(text, 'user');
      input.value = '';
      chatChips.innerHTML = '';
      setTimeout(() => {
        addMessage('Спасибо! Я передам флористу.', 'bot');
        renderChips('start'); 
      }, 1000);
    });
  }

  // === 6. АНИМАЦИЯ ЦИФР ===
  const counters = document.querySelectorAll('.counter');
  const animateCounter = (counter) => {
    const target = +counter.getAttribute('data-target');
    const suffix = counter.getAttribute('data-suffix') || '';
    const duration = 2000;
    let startTime = null;
    const step = (timestamp) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / duration, 1);
      counter.textContent = Math.floor(progress * target) + suffix;
      if (progress < 1) window.requestAnimationFrame(step);
      else counter.textContent = target + suffix;
    };
    window.requestAnimationFrame(step);
  };

  if (counters.length > 0) {
    const observer = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });
    counters.forEach(counter => observer.observe(counter));
  }

  // === 7. ТЁМНАЯ ТЕМА ===
  const themeToggle = document.getElementById('theme-toggle');
  const themeIcon = document.getElementById('theme-icon');
  
  // Проверяем сохраненную тему при загрузке
  if (localStorage.getItem('theme') === 'dark') {
    document.body.classList.add('dark-theme');
    if (themeIcon) themeIcon.textContent = '☀️';
  }

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      document.body.classList.toggle('dark-theme');
      
      if (document.body.classList.contains('dark-theme')) {
        localStorage.setItem('theme', 'dark');
        if (themeIcon) themeIcon.textContent = '☀️';
      } else {
        localStorage.setItem('theme', 'light');
        if (themeIcon) themeIcon.textContent = '🌙';
      }
    });
  }

  // === 8. ПРАКТИКА 15 (Безопасный вывод) ===
  const messageElement = document.getElementById('js-message');
  if (messageElement && typeof shopName !== 'undefined' && typeof product !== 'undefined') {
    messageElement.textContent = `JavaScript подключён. В магазине "${shopName}" доступно ${product.stockCount} шт. товара "${product.title}".`;
  }
});