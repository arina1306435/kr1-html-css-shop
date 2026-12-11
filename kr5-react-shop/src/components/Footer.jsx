import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-col">
            <Link to="/" className="site-logo">ЗЕЛЕНЫЙ ДОМ</Link>
            <p className="footer-desc">Магазин премиальных растений с заботой о каждом листочке.</p>
          </div>
          <div className="footer-col">
            <h4>Разделы</h4>
            <ul className="footer-list">
              <li><Link to="/">Главная</Link></li>
              <li><Link to="/catalog">Каталог</Link></li>
              <li><Link to="/about">О нас</Link></li>
              <li><Link to="/contacts">Контакты</Link></li>
            </ul>
          </div>
          <div className="footer-col footer-col--contacts">
            <h4>Контакты</h4>
            <ul className="footer-list">
              <li>📍 г. Москва, ул. Ботаническая, д. 10</li>
              <li>📞 +7 (495) 123-45-67</li>
              <li>🕒 Ежедневно с 10:00 до 21:00</li>
              <li>✉️ hello@zelenydom.ru</li>
            </ul>
          </div>
        </div>
        <div className="footer-bottom">
          <p>&copy; 2026 Зеленый дом. Все права защищены.</p>
        </div>
      </div>
    </footer>
  );
}