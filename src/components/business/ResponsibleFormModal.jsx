import { useState, useEffect, useRef } from 'react';
// Подключаем базовую оболочку модального окна без иконочных библиотек
import Modal from '../ui/Modal';

// Модальное окно добавления/редактирования ответственного лица:
// поля ввода — ФИО, должность, телефон и email
export default function ResponsibleFormModal({
  isOpen,
  onClose,
  onSave,
  initialData = null,
}) {
  // Основное состояние полей формы
  const [formData, setFormData] = useState({
    full_name: '',
    position: '',
    phone: '',
    email: '',
  });

  // Сообщения об ошибках валидации по полям
  const [errors, setErrors] = useState({});

  // Отслеживаем переход isOpen из false в true, чтобы инициализировать форму только при открытии
  const wasOpenRef = useRef(false);

  useEffect(() => {
    const justOpened = isOpen && !wasOpenRef.current;
    wasOpenRef.current = isOpen;

    if (!justOpened) return;

    if (initialData) {
      setFormData({
        full_name: initialData.full_name || '',
        position: initialData.position || '',
        phone: initialData.phone || '',
        email: initialData.email || '',
      });
    } else {
      setFormData({
        full_name: '',
        position: '',
        phone: '',
        email: '',
      });
    }

    setErrors({});
  }, [isOpen, initialData]);

  // Проверяем обязательные поля и базовый формат email/телефона
  const validate = () => {
    const newErrors = {};
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!formData.full_name.trim()) {
      newErrors.full_name = 'Укажите ФИО';
    }
    if (!formData.position.trim()) {
      newErrors.position = 'Укажите должность';
    }
    if (!formData.phone.trim()) {
      newErrors.phone = 'Укажите телефон';
    }
    if (!formData.email.trim()) {
      newErrors.email = 'Укажите email';
    } else if (!emailPattern.test(formData.email.trim())) {
      newErrors.email = 'Введите корректный email';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Отправляем очищенные данные формы после проверки
  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    onSave?.({
      full_name: formData.full_name.trim(),
      position: formData.position.trim(),
      phone: formData.phone.trim(),
      email: formData.email.trim(),
    });
  };

  // Обновляем поле и очищаем ошибку по нему при вводе
  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={initialData ? 'Редактировать ответственного' : 'Добавить ответственного'}
      subtitle="Укажите ФИО, должность и контакты ответственного лица"
    >
      <form onSubmit={handleSubmit}>
        <div className="modal-form-grid">
          {/* ФИО */}
          <div className="m-form-group">
            <label htmlFor="resp-full-name">ФИО</label>
            <input
              id="resp-full-name"
              type="text"
              className={`m-input ${errors.full_name ? 'm-input-error' : ''}`}
              placeholder="Например, Иванов Иван Иванович"
              value={formData.full_name}
              onChange={(e) => handleChange('full_name', e.target.value)}
            />
            {errors.full_name && (
              <span className="field-error-text">{errors.full_name}</span>
            )}
          </div>

          {/* Должность */}
          <div className="m-form-group">
            <label htmlFor="resp-position">Должность</label>
            <input
              id="resp-position"
              type="text"
              className={`m-input ${errors.position ? 'm-input-error' : ''}`}
              placeholder="Например, Заведующий лабораторией"
              value={formData.position}
              onChange={(e) => handleChange('position', e.target.value)}
            />
            {errors.position && (
              <span className="field-error-text">{errors.position}</span>
            )}
          </div>

          {/* Телефон */}
          <div className="m-form-group">
            <label htmlFor="resp-phone">Телефон</label>
            <input
              id="resp-phone"
              type="tel"
              className={`m-input ${errors.phone ? 'm-input-error' : ''}`}
              placeholder="Например, +7 (921) 555-01-23"
              value={formData.phone}
              onChange={(e) => handleChange('phone', e.target.value)}
            />
            {errors.phone && <span className="field-error-text">{errors.phone}</span>}
          </div>

          {/* Email */}
          <div className="m-form-group">
            <label htmlFor="resp-email">Email</label>
            <input
              id="resp-email"
              type="email"
              className={`m-input ${errors.email ? 'm-input-error' : ''}`}
              placeholder="Например, ivanov@university.ru"
              value={formData.email}
              onChange={(e) => handleChange('email', e.target.value)}
            />
            {errors.email && <span className="field-error-text">{errors.email}</span>}
          </div>
        </div>

        <div className="modal-footer">
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            Отмена
          </button>
          <button type="submit" className="btn btn-primary">
            Сохранить
          </button>
        </div>
      </form>
    </Modal>
  );
}