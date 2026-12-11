import ContactForm from '../components/ContactForm';

export default function Contacts() {
  return (
    <div className="container section">
      <h1 className="section__title">Контакты</h1>
      
      <div className="contacts-wrapper">
        {/* Левая колонка с адресом */}
        <div className="contacts-left">
          <div className="contacts-card">
            <div className="contacts-info">
              <p><strong>Адрес оранжереи:</strong><br />г. Москва, ул. Ботаническая, д. 10</p>
              <p><strong>Телефон:</strong><br />+7 (495) 123-45-67</p>
              <p><strong>Режим работы:</strong><br />Ежедневно с 10:00 до 21:00</p>
            </div>
          </div>
        </div>

        {/* Правая колонка с формой */}
        <div className="contacts-form-wrapper">
          <div className="contact-form-header">
            <h2 className="contact-form-title">Остались вопросы?</h2>
            <p className="contact-form-subtitle">Оставьте заявку, и наш флорист свяжется с вами.</p>
          </div>
          <ContactForm />
        </div>
      </div>
    </div>
  );
}