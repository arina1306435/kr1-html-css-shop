import { useState, useEffect } from 'react';
import { products as initialProducts } from '../data'; // Импортируем данные
import ProductCard from '../components/ProductCard';

export default function Catalog() {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [sort, setSort] = useState('default');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;

  // Фильтрация и сортировка
  let filtered = initialProducts.filter(p => {
    const matchSearch = p.title.toLowerCase().includes(search.toLowerCase());
    const matchCategory = category === 'all' || p.category === category;
    return matchSearch && matchCategory;
  });

  if (sort === 'price-asc') filtered.sort((a, b) => a.price - b.price);
  if (sort === 'price-desc') filtered.sort((a, b) => b.price - a.price);
  if (sort === 'name') filtered.sort((a, b) => a.title.localeCompare(b.title));

  // Пагинация
  const totalPages = Math.ceil(filtered.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const currentItems = filtered.slice(startIndex, startIndex + itemsPerPage);

  // Сброс страницы при фильтрации
  useEffect(() => { setCurrentPage(1); }, [search, category, sort]);

  return (
    <div className="container section">
      <h1 className="section__title">Каталог</h1>
      
      {/* Панель управления */}
      <div className="catalog-controls">
        <input 
          type="text" 
          placeholder="Поиск..." 
          value={search} 
          onChange={(e) => setSearch(e.target.value)} 
          className="catalog-search"
        />
        <div className="catalog-selects">
          <select value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="all">Все растения</option>
            <option value="flowers">Комнатные цветы</option>
            <option value="succulents">Суккуленты</option>
            <option value="palms">Пальмы</option>
          </select>
          <select value={sort} onChange={(e) => setSort(e.target.value)}>
            <option value="default">По умолчанию</option>
            <option value="price-asc">Сначала дешевле</option>
            <option value="price-desc">Сначала дороже</option>
            <option value="name">По названию</option>
          </select>
        </div>
      </div>

      <p className="products-count">Найдено товаров: {filtered.length}</p>

      {/* Сетка товаров */}
      {currentItems.length > 0 ? (
        <div className="products-grid">
          {currentItems.map(p => <ProductCard key={p.id} product={p} />)}
        </div>
      ) : (
        <div className="empty-state">
          <h3>Ничего не найдено</h3>
          <p>Попробуйте изменить запрос или фильтры.</p>
        </div>
      )}

      {/* Пагинация */}
      {totalPages > 1 && (
        <div className="pagination">
          <button 
            className="pagination__btn" 
            disabled={currentPage === 1} 
            onClick={() => setCurrentPage(p => p - 1)}
          >‹</button>
          
          {Array.from({ length: totalPages }, (_, i) => i + 1).map(num => (
            <button 
              key={num} 
              className={`pagination__btn ${currentPage === num ? 'is-active' : ''}`}
              onClick={() => setCurrentPage(num)}
            >{num}</button>
          ))}

          <button 
            className="pagination__btn" 
            disabled={currentPage === totalPages} 
            onClick={() => setCurrentPage(p => p + 1)}
          >›</button>
        </div>
      )}
    </div>
  );
}