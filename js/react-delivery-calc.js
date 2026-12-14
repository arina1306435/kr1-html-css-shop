const { useState } = React;

function DeliveryCalc() {
  const [total, setTotal] = useState(0);
  const [result, setResult] = useState('');

  const calculate = () => {
    if (total === 0) {
      setResult('Введите сумму заказа');
      return;
    }
    if (total >= 5000) {
      setResult('Доставка бесплатно! 🎉');
    } else {
      setResult('Стоимость доставки: 390 ₽');
    }
  };

  return (
    <div style={{ background: '#f9f6f0', padding: '30px', borderRadius: '12px', maxWidth: '400px', margin: '40px auto', textAlign: 'center' }}>
      <h3 style={{ marginTop: 0, color: '#1a3c1a' }}>Калькулятор доставки</h3>
      <input 
        type="number" 
        placeholder="Сумма заказа (₽)" 
        className="order-form__input" 
        value={total || ''} 
        onChange={(e) => setTotal(Number(e.target.value))}
        style={{ marginBottom: '15px', width: '100%', boxSizing: 'border-box' }}
      />
      <button className="btn" onClick={calculate} style={{ width: '100%' }}>Рассчитать</button>
      {result && <p style={{ marginTop: '15px', fontWeight: 'bold', color: '#1a3c1a' }}>{result}</p>}
    </div>
  );
}

const calcRoot = document.getElementById('react-delivery-calc-root');
if (calcRoot) {
  const root = ReactDOM.createRoot(calcRoot);
  root.render(<DeliveryCalc />);
}