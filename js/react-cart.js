const { useState, useEffect } = React;

function CartWidget() {
  const [cart, setCart] = useState(() => JSON.parse(localStorage.getItem('cart')) || []);
  const [isOpen, setIsOpen] = useState(false);

  // Сохраняем корзину при изменении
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
      setIsOpen(true); // Открываем корзину при добавлении
    };
    window.addEventListener('add-to-cart', handleAddToCart);
    return () => window.removeEventListener('add-to-cart', handleAddToCart);
  }, []);

  const removeFromCart = (id) => setCart(prev => prev.filter(item => item.id !== id));
  const totalPrice = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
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

      {/* Выезжающая панель */}
      <div className={`cart-overlay ${isOpen ? 'is-active' : ''}`} onClick={() => setIsOpen(false)}></div>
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
                  <p className="cart-item__price">{item.price} ₽</p>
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
            <div className="cart-total">
              <span>Итого:</span>
              <span>{totalPrice.toLocaleString('ru-RU')} ₽</span>
            </div>
            <button className="btn" style={{ width: '100%' }}>Оформить заказ</button>
          </div>
        )}
      </aside>
    </>
  );
}

// Монтируем React
const cartRoot = document.getElementById('react-cart-root');
if (cartRoot) {
  const root = ReactDOM.createRoot(cartRoot);
  root.render(<CartWidget />);
}