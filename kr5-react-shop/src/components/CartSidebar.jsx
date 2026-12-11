import { useContext } from 'react';
import { CartContext } from '../context/CartContext';

export default function CartSidebar({ isOpen, onClose }) {
  const { cart, removeFromCart, totalPrice } = useContext(CartContext);

  return (
    <>
      {/* Затемнение фона */}
      <div 
        className={`cart-overlay ${isOpen ? 'is-active' : ''}`} 
        onClick={onClose}
      ></div>

      {/* Сама корзина */}
      <aside className={`cart-sidebar ${isOpen ? 'is-active' : ''}`}>
        <div className="cart-sidebar__header">
          <h2>Ваша корзина</h2>
          <button className="cart-sidebar__close" onClick={onClose}>&times;</button>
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
                    <button 
                      className="cart-item__remove" 
                      onClick={() => removeFromCart(item.id)}
                    >
                      Удалить
                    </button>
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
            <button className="btn" style={{ width: '100%' }}>
              Оформить заказ
            </button>
          </div>
        )}
      </aside>
    </>
  );
}