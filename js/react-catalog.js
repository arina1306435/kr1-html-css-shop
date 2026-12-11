const { useState, useEffect } = React;

function Catalog() {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [sort, setSort] = useState('default');
  const [currentPage, setCurrentPage] = useState(1);
  const [favorites, setFavorites] = useState(() => JSON.parse(localStorage.getItem('favs')) || []);
  const [selectedProduct, setSelectedProduct] = useState(null); // Для модалки
  const itemsPerPage = 6;

  useEffect(() => {
    fetch('http://localhost:8080/api/products')
      .then(res => res.json())
      .then(data => setProducts(data))
      .catch(() => {
        if (typeof products !== 'undefined') setProducts(products);
      });
  }, []);

  // Сохраняем избранное
  useEffect(() => {
    localStorage.setItem('favs', JSON.stringify(favorites));
  }, [favorites]);

  const toggleFavorite = (e, id) => {
    e.stopPropagation();
    setFavorites(prev => 
      prev.includes(id) ? prev.filter(favId => favId !== id) : [...prev, id]
    );
  };

  let filtered = products.filter(p => {
    const matchSearch = p.title.toLowerCase().includes(search.toLowerCase());
    const matchCategory = category === 'all' || p.category === category;
    return matchSearch && matchCategory;
  });

  if (sort === 'price-asc') filtered.sort((a, b) => a.price - b.price);
  if (sort === 'price-desc') filtered.sort((a, b) => b.price - a.price);
  if (sort === 'name') filtered.sort((a, b) => a.title.localeCompare(b.title));

  const totalPages = Math.ceil(filtered.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const currentItems = filtered.slice(startIndex, startIndex + itemsPerPage);

  useEffect(() => { setCurrentPage(1); }, [search, category, sort]);

  return (
    <div className="react-catalog-container">
      <div className="catalog-controls">
        <input type="search" placeholder="Поиск..." className="catalog-search" value={search} onChange={(e) => setSearch(e.target.value)} />
        <div className="catalog-selects">
          <select value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="all">Все растения</option>
            <option value="flowers">Комнатные цветы</option>
            <option value="succulents">Суккуленты и кактусы</option>
            <option value="palms">Пальмы и крупномеры</option>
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

      {currentItems.length > 0 ? (
        <div className="products-grid">
          {currentItems.map(p => {
            const isFav = favorites.includes(p.id);
            return (
              <div className="product-card" key={p.id} onClick={() => setSelectedProduct(p)}>
                <button className="product-card__fav" onClick={(e) => toggleFavorite(e, p.id)}>
                  {isFav ? '❤️' : '🤍'}
                </button>
                <img src={p.image} alt={p.title} className="product-card__img" />
                <div className="product-card__body">
                  <h3 className="product-card__title">{p.title}</h3>
                  <p className="product-card__desc">{p.desc}</p>
                  <p className="product-card__price">{p.price.toLocaleString('ru-RU')} ₽</p>
                  <button className="btn btn--outline" onClick={(e) => {
                    e.stopPropagation();
                    window.dispatchEvent(new CustomEvent('add-to-cart', { detail: p }));
                  }}>В корзину</button>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="empty-state">
          <h2 className="empty-state__title">Ничего не найдено</h2>
          <button className="btn btn--outline" onClick={() => { setSearch(''); setCategory('all'); }}>Сбросить фильтры</button>
        </div>
      )}

      {totalPages > 1 && (
        <div className="pagination">
          <button className="pagination__btn" disabled={currentPage === 1} onClick={() => setCurrentPage(p => p - 1)}>‹</button>
          {Array.from({ length: totalPages }, (_, i) => i + 1).map(num => (
            <button key={num} className={`pagination__btn ${currentPage === num ? 'is-active' : ''}`} onClick={() => setCurrentPage(num)}>{num}</button>
          ))}
          <button className="pagination__btn" disabled={currentPage === totalPages} onClick={() => setCurrentPage(p => p + 1)}>›</button>
        </div>
      )}

      {/* МОДАЛЬНОЕ ОКНО ТОВАРА */}
      {selectedProduct && (
        <div className="modal-overlay" onClick={() => setSelectedProduct(null)} style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 2000 }}>
          <div className="product-dialog" onClick={(e) => e.stopPropagation()} style={{ background: '#fff', padding: '30px', borderRadius: '12px', maxWidth: '800px', width: '90%', position: 'relative' }}>
            <button className="modal-close" onClick={() => setSelectedProduct(null)} style={{ position: 'absolute', top: '15px', right: '15px', fontSize: '28px', border: 'none', background: 'none', cursor: 'pointer' }}>&times;</button>
            <div style={{ display: 'flex', gap: '30px' }}>
              <img src={selectedProduct.image} alt={selectedProduct.title} style={{ width: '45%', objectFit: 'cover', borderRadius: '8px' }} />
              <div>
                <h2 style={{ fontSize: '32px', margin: '0 0 10px' }}>{selectedProduct.title}</h2>
                <p style={{ fontSize: '24px', fontWeight: 'bold', color: '#1a3c1a', marginBottom: '15px' }}>{selectedProduct.price.toLocaleString('ru-RU')} ₽</p>
                <p style={{ color: '#444', marginBottom: '20px' }}>{selectedProduct.desc}</p>
                <button className="btn" style={{ width: '100%' }} onClick={() => {
                  window.dispatchEvent(new CustomEvent('add-to-cart', { detail: selectedProduct }));
                  setSelectedProduct(null);
                }}>В корзину</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

const rootElement = document.getElementById('react-catalog-root');
if (rootElement) {
  const root = ReactDOM.createRoot(rootElement);
  root.render(<Catalog />);
}