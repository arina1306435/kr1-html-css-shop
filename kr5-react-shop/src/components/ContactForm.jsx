import { useState } from 'react';

export default function ContactForm() {
  const [formData, setFormData] = useState({ name: '', phone: '', email: '' });
  const [errors, setErrors] = useState({});
  const [success, setSuccess] = useState(false);

  const validate = () => {
    let newErrors = {};
    if (formData.name.trim().length < 2) newErrors.name = 'Введите имя (минимум 2 символа)';
    if (formData.phone.replace(/\D/g, '').length < 11) newErrors.phone = 'Введите корректный телефон (11 цифр)';
    if (!formData.email.includes('@')) newErrors.email = 'Введите корректный Email';
    return newErrors;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const validationErrors = validate();
    setErrors(validationErrors);
    
    if (Object.keys(validationErrors).length === 0) {
      setSuccess(true);
      setFormData({ name: '', phone: '', email: '' });
      setTimeout(() => setSuccess(false), 5000);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (errors[e.target.name]) setErrors({ ...errors, [e.target.name]: null });
  };

  return (
    <form className="order-form order-form--page" onSubmit={handleSubmit} noValidate>
      {success && <div className="form-success">Заявка успешно отправлена!</div>}
      
      <div className="order-form__group">
        <label className="order-form__label">Ваше имя *</label>
        <input 
          className="order-form__input" 
          name="name" 
          value={formData.name} 
          onChange={handleChange} 
          placeholder="Иван"
          style={{ borderColor: errors.name ? '#d9534f' : '#c0d0c0' }}
        />
        {errors.name && <span style={{ color: '#d9534f', fontSize: '12px' }}>{errors.name}</span>}
      </div>

      <div className="order-form__group">
        <label className="order-form__label">Телефон *</label>
        <input 
          className="order-form__input" 
          name="phone" 
          value={formData.phone} 
          onChange={handleChange} 
          placeholder="+7 (___) ___-__-__"
          style={{ borderColor: errors.phone ? '#d9534f' : '#c0d0c0' }}
        />
        {errors.phone && <span style={{ color: '#d9534f', fontSize: '12px' }}>{errors.phone}</span>}
      </div>

      <div className="order-form__group order-form__group--wide">
        <label className="order-form__label">Email</label>
        <input 
          className="order-form__input" 
          name="email" 
          value={formData.email} 
          onChange={handleChange} 
          placeholder="hello@example.com"
          style={{ borderColor: errors.email ? '#d9534f' : '#c0d0c0' }}
        />
        {errors.email && <span style={{ color: '#d9534f', fontSize: '12px' }}>{errors.email}</span>}
      </div>

      <div className="order-form__group order-form__group--wide">
        <button type="submit" className="btn" style={{ width: '100%', padding: '15px' }}>
          Отправить заявку
        </button>
      </div>
    </form>
  );
}