const { useState, useEffect } = React;

function CartWidget() {
  const [cart, setCart] = useState(() => JSON.parse(localStorage.getItem('cart')) || []);
  const [isOpen, setIsOpen] = useState(false);
  const [promo, setPromo] = useState('');           // Введённый промокод
  const [discount, setDiscount] = useState(0);      // Скидка в процентах
  const [promoMessage, setPromoMessage] = useState(''); // Сообщение о промокоде

  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(cart));
  }, [cart]);

  // Слушаем событие добавления в корзину
  useEffect(() => {
    const handleAddToCart = (e) => {
      const product = e.detail;
      setCart(prev => {
        const existing = prev.find(item => item.id === product.id);
        if (existing) {
          return prev.map(item => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item);
        }
        return [...prev, { ...product, quantity: 1 }];
      });
      setIsOpen(true);
    };
    window.addEventListener('add-to-cart', handleAddToCart);
    return () => window.removeEventListener('add-to-cart', handleAddToCart);
  }, []);

  const removeFromCart = (id) => setCart(prev => prev.filter(item => item.id !== id));

  const applyPromo = () => {
    const code = promo.trim().toUpperCase();
    if (code === 'GREEN10') {
      setDiscount(10);
      setPromoMessage('Промокод применён: скидка 10%');
    } else {
      setDiscount(0);
      setPromoMessage('Неверный промокод');
    }
  };

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const discountAmount = subtotal * (discount / 100);
  const totalAfterDiscount = subtotal - discountAmount;

  // Доставка: бесплатно от 5000 ₽, иначе 390 ₽
  const deliveryCost = subtotal >= 5000 ? 0 : 390;
  const totalPrice = totalAfterDiscount + deliveryCost;
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <>
      {/* Иконка корзины в шапке */}
      <button
        className="header-cart-btn"
        onClick={() => setIsOpen(true)}
        style={{ background: 'none', border: 'none', cursor: 'pointer', position: 'relative', fontSize: '20px' }}
      >
        🛒
        {totalItems > 0 && <span className="cart-count" style={{ display: 'flex' }}>{totalItems}</span>}
      </button>

      {/* Затемнение */}
      <div className={`cart-overlay ${isOpen ? 'is-active' : ''}`} onClick={() => setIsOpen(false)}></div>

      {/* Панель корзины */}
      <aside className={`cart-sidebar ${isOpen ? 'is-active' : ''}`}>
        <div className="cart-sidebar__header">
          <h2>Ваша корзина</h2>
          <button className="cart-sidebar__close" onClick={() => setIsOpen(false)}>&times;</button>
        </div>

        <div className="cart-sidebar__body">
          {cart.length === 0 ? (
            <p className="cart-empty">Ваша корзина пуста</p>
          ) : (
            cart.map(item => (
              <div className="cart-item" key={item.id}>
                <img src={item.image} alt={item.title} className="cart-item__img" />
                <div className="cart-item__info">
                  <h4 className="cart-item__title">{item.title}</h4>
                  <p className="cart-item__price">{item.price.toLocaleString('ru-RU')} ₽</p>
                  <div className="cart-item__controls">
                    <span>Кол-во: {item.quantity}</span>
                    <button className="cart-item__remove" onClick={() => removeFromCart(item.id)}>Удалить</button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {cart.length > 0 && (
          <div className="cart-sidebar__footer">
            {/* Промокод */}
            <div style={{ marginBottom: '10px' }}>
              <div style={{ display: 'flex', gap: '8px' }}>
                <input
                  type="text"
                  placeholder="Промокод"
                  value={promo}
                  onChange={(e) => setPromo(e.target.value)}
                  className="order-form__input"
                  style={{ flex: 1 }}
                />
                <button className="btn btn--outline btn--sm" onClick={applyPromo}>OK</button>
              </div>
              {promoMessage && (
                <p style={{ fontSize: '12px', marginTop: '5px', color: discount > 0 ? 'green' : 'red' }}>
                  {promoMessage}
                </p>
              )}
            </div>

            {/* Суммы */}
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', marginBottom: '5px' }}>
              <span>Сумма:</span>
              <span>{subtotal.toLocaleString('ru-RU')} ₽</span>
            </div>

            {discount > 0 && (
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', marginBottom: '5px', color: 'green' }}>
                <span>Скидка ({discount}%):</span>
                <span>-{discountAmount.toLocaleString('ru-RU')} ₽</span>
              </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '14px', marginBottom: '5px' }}>
              <span>Доставка:</span>
              <span>{deliveryCost === 0 ? 'Бесплатно' : `${deliveryCost} ₽`}</span>
            </div>

            <div className="cart-total">
              <span>Итого:</span>
              <span>{totalPrice.toLocaleString('ru-RU')} ₽</span>
            </div>

            <button
              className="btn"
              style={{ width: '100%' }}
              onClick={async () => {
                if (cart.length === 0) return;
                try {
                  await fetch('http://localhost:8080/api/order', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ items: cart, total: totalPrice, delivery: deliveryCost, discount })
                  });
                  alert('Заказ успешно отправлен на сервер Go!');
                } catch (e) {
                  alert('Заказ оформлен локально (сервер Go выключен).');
                }
                setCart([]);
                setDiscount(0);
                setPromo('');
                setPromoMessage('');
                setIsOpen(false);
              }}
            >
              Оформить заказ
            </button>
          </div>
        )}
      </aside>
    </>
  );
}

const cartRoot = document.getElementById('react-cart-root');
if (cartRoot) {
  const root = ReactDOM.createRoot(cartRoot);
  root.render(<CartWidget />);
}