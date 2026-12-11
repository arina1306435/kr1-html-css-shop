const { useState } = React;

function TipWidget() {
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
    <div style={{ textAlign: 'center', marginTop: '40px' }}>
      <button className="btn btn--outline" onClick={fetchTip} disabled={loading}>
        {loading ? 'Загрузка...' : '✨ Получить совет от Go'}
      </button>
      {tip && <p style={{ marginTop: '20px', fontSize: '18px', fontStyle: 'italic', color: '#1a3c1a' }}>🌿 {tip}</p>}
    </div>
  );
}

const tipRoot = document.getElementById('react-tip-root');
if (tipRoot) {
  const root = ReactDOM.createRoot(tipRoot);
  root.render(<TipWidget />);
}