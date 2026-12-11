const { useState } = React;

function ContactForm() {
  const [formData, setFormData] = useState({ name: '', phone: '', email: '' });
  const [errors, setErrors] = useState({});
  const [success, setSuccess] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    let newErrors = {};
    if (formData.name.length < 2) newErrors.name = 'Введите имя';
    if (formData.phone.replace(/\D/g, '').length < 11) newErrors.phone = 'Введите телефон';
    if (!formData.email.includes('@')) newErrors.email = 'Введите email';
    
    setErrors(newErrors);
    
    if (Object.keys(newErrors).length === 0) {
      setSuccess(true);
      setFormData({ name: '', phone: '', email: '' });
      setTimeout(() => setSuccess(false), 5000);
    }
  };

  return (
    <form className="order-form" onSubmit={handleSubmit} noValidate>
      {success && <div className="form-success">Заявка отправлена!</div>}
      <div className="order-form__group">
        <label className="order-form__label">Имя</label>
        <input className="order-form__input" name="name" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} />
        {errors.name && <span style={{ color: 'red', fontSize: '12px' }}>{errors.name}</span>}
      </div>
      <div className="order-form__group">
        <label className="order-form__label">Телефон</label>
        <input className="order-form__input" name="phone" value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} />
        {errors.phone && <span style={{ color: 'red', fontSize: '12px' }}>{errors.phone}</span>}
      </div>
      <div className="order-form__group">
        <label className="order-form__label">Email</label>
        <input className="order-form__input" name="email" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} />
        {errors.email && <span style={{ color: 'red', fontSize: '12px' }}>{errors.email}</span>}
      </div>
      <button type="submit" className="btn" style={{ width: '100%' }}>Отправить</button>
    </form>
  );
}

const formRoot = document.getElementById('react-form-root');
if (formRoot) {
  const root = ReactDOM.createRoot(formRoot);
  root.render(<ContactForm />);
}