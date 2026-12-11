import { useState } from 'react';

export default function About() {
  const [tip, setTip] = useState('');
  const [loading, setLoading] = useState(false);

  const fetchTip = async () => {
    setLoading(true);
    try {
      const res = await fetch('http://localhost:8080/api/tip');
      const data = await res.json();
      setTip(data.tip);
    } catch (error) {
      setTip('Не удалось получить совет. Сервер Go не запущен.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container section">
      <h1 className="section__title">О нашей оранжерее</h1>

      <div className="about-block">
        <div className="about-block__image">
          <img src="/images/greenhouse.webp" alt="Оранжерея" className="img-fluid" />
        </div>
        <div className="about-block__content">
          <h2>Наша история</h2>
          <p style={{ marginBottom: '15px' }}>«Зеленый дом» начался с маленькой теплицы в Подмосковье более 10 лет назад. Мы сами выращиваем растения и не используем вредную химию.</p>
          <p>Наша миссия — сделать так, чтобы в каждом доме был свой зеленый уголок.</p>
        </div>
      </div>

      {/* Фича: Совет от Go */}
      <section className="section" style={{ marginTop: '40px', textAlign: 'center' }}>
        <h2 className="section__title">Совет дня</h2>
        <button className="btn btn--outline" onClick={fetchTip} disabled={loading}>
          {loading ? 'Загрузка...' : '✨ Получить совет от Go'}
        </button>
        {tip && <p style={{ marginTop: '20px', fontSize: '18px', fontStyle: 'italic', color: '#1a3c1a' }}>🌿 {tip}</p>}
      </section>
    </div>
  );
}