import { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import { CartContext } from '../context/CartContext';
import CartSidebar from './CartSidebar'; // Импортируем корзину

export default function Header() {
  const { cart } = useContext(CartContext);
  const [isDark, setIsDark] = useState(() => localStorage.getItem('theme') === 'dark');
  const [isCartOpen, setIsCartOpen] = useState(false); // Состояние для корзины

  useEffect(() => {
    if (isDark) {
      document.body.classList.add('dark-theme');
      localStorage.setItem('theme', 'dark');
    } else {
      document.body.classList.remove('dark-theme');
      localStorage.setItem('theme', 'light');
    }
  }, [isDark]);

  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <>
      <header className="site-header">
        <div className="container site-header__inner">
          <Link to="/" className="site-logo">ЗЕЛЕНЫЙ ДОМ</Link>
          <nav className="site-nav">
            <ul className="site-nav__list">
              <li><Link to="/" className="site-nav__link">Главная</Link></li>
              <li><Link to="/catalog" className="site-nav__link">Каталог</Link></li>
              <li><Link to="/contacts" className="site-nav__link">Контакты</Link></li>
              <li><Link to="/about" className="site-nav__link">О нас</Link></li>
            </ul>
          </nav>
          <div className="header-actions">
            <button onClick={() => setIsDark(!isDark)} style={{background:'none', border:'none', cursor:'pointer', fontSize:'20px', marginRight: '15px'}}>
              {isDark ? '☀️' : '🌙'}
            </button>
            
            {/* Кнопка корзины */}
            <button 
              className="header-cart-btn" 
              onClick={() => setIsCartOpen(true)}
              style={{background:'none', border:'none', cursor:'pointer', fontSize:'20px', position:'relative'}}
            >
              🛒
              {totalItems > 0 && (
                <span className="cart-count" style={{ display: 'flex' }}>{totalItems}</span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Подключаем выезжающую корзину */}
      <CartSidebar isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />
    </>
  );
}