import { useContext, useState, useEffect } from 'react';
import { CartContext } from '../context/CartContext';

export default function ProductCard({ product }) {
  const { addToCart } = useContext(CartContext);
  const [isFav, setIsFav] = useState(false);

  // Проверяем избранное при загрузке
  useEffect(() => {
    const favs = JSON.parse(localStorage.getItem('favorites')) || [];
    setIsFav(favs.includes(product.id));
  }, [product.id]);

  const toggleFavorite = (e) => {
    e.stopPropagation(); // Чтобы не срабатывал клик по всей карточке
    let favs = JSON.parse(localStorage.getItem('favorites')) || [];
    
    if (favs.includes(product.id)) {
      favs = favs.filter(id => id !== product.id);
      setIsFav(false);
    } else {
      favs.push(product.id);
      setIsFav(true);
    }
    localStorage.setItem('favorites', JSON.stringify(favs));
  };

  return (
    <article className="product-card">
      <button 
        className={`product-card__fav ${isFav ? 'is-active' : ''}`} 
        onClick={toggleFavorite}
        aria-label="Добавить в избранное"
      >
        {isFav ? '❤️' : '🤍'}
      </button>

      <img src={product.image} alt={product.title} className="product-card__img" />
      
      <div className="product-card__body">
        <h3 className="product-card__title">{product.title}</h3>
        <p className="product-card__desc">{product.desc}</p>
        <p className="product-card__price">{product.price.toLocaleString('ru-RU')} ₽</p>
        <button 
          className="btn btn--outline" 
          onClick={() => addToCart(product)}
        >
          В корзину
        </button>
      </div>
    </article>
  );
}