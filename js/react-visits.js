const { useState, useEffect } = React;

function VisitCounter() {
  const [visits, setVisits] = useState(0);

  useEffect(() => {
    // Получаем текущее число визитов
    let currentVisits = Number(localStorage.getItem('visits')) || 0;
    currentVisits += 1;
    localStorage.setItem('visits', currentVisits);
    setVisits(currentVisits);
  }, []);

  return (
    <div style={{ textAlign: 'center', padding: '10px', fontSize: '14px', color: '#666' }}>
      Вы заходите к нам {visits} раз!
    </div>
  );
}

const visitsRoot = document.getElementById('react-visits-root');
if (visitsRoot) {
  const root = ReactDOM.createRoot(visitsRoot);
  root.render(<VisitCounter />);
}