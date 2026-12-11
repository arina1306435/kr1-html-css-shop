import { products } from '../data';
import ProductCard from '../components/ProductCard';
import { Link } from 'react-router-dom';

export default function Home() {
  // Берем первые 3 товара для блока "Популярное"
  const popularProducts = products.slice(0, 3);

  return (
    <div className="container">
      {/* HERO */}
      <section className="hero">
        <div className="hero__content">
          <h1 className="hero__title">Озелени свой дом с любовью</h1>
          <p className="hero__text">Редкие и популярные комнатные растения с бережной доставкой до двери.</p>
          <Link to="/catalog" className="btn">Перейти в каталог</Link>
        </div>
        <div className="hero__image">
          <img src="/images/plant-1.webp" alt="Растение в горшке" className="img-fluid" />
        </div>
      </section>

      {/* ПОПУЛЯРНЫЕ ТОВАРЫ */}
      <section className="section">
        <h2 className="section__title">Популярные растения</h2>
        <div className="products-grid">
          {popularProducts.map(product => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* ПРЕИМУЩЕСТВА */}
      <section className="section">
        <h2 className="section__title">Почему выбирают нас</h2>
        <div className="features-grid">
          <div className="feature-card">
            <div className="feature-icon">🌿</div>
            <h3>Только здоровые растения</h3>
            <p>Каждое растение проходит осмотр флориста перед отправкой.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">🚚</div>
            <h3>Бережная доставка</h3>
            <p>Упаковываем так, чтобы ни один листок не пострадал в пути.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">🛡️</div>
            <h3>Гарантия приживаемости</h3>
            <p>Если растение не приживётся за 14 дней — заменим бесплатно.</p>
          </div>
        </div>
      </section>
    </div>
  );
}