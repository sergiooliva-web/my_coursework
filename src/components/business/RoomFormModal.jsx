import { useState, useEffect, useRef } from 'react';
// Подключаем базовую оболочку модального окна без иконочных библиотек
import Modal from '../ui/Modal';

// Модальное окно добавления/редактирования аудитории:
// поля ввода — номер аудитории, корпус и этаж
export default function RoomFormModal({
  isOpen,
  onClose,
  onSave,
  initialData = null,
}) {
  // Состояние полей формы аудитории
  const [formData, setFormData] = useState({
    number: '',
    building: '',
    floor: '',
  });

  // Состояние сообщений об ошибках валидации
  const [errors, setErrors] = useState({});

  // Отслеживаем переход isOpen из false в true, чтобы сбрасывать/заполнять форму только при открытии
  const wasOpenRef = useRef(false);

  useEffect(() => {
    const justOpened = isOpen && !wasOpenRef.current;
    wasOpenRef.current = isOpen;

    if (!justOpened) return;

    if (initialData) {
      setFormData({
        number: initialData.number || '',
        building: initialData.building || '',
        floor: initialData.floor ?? '',
      });
    } else {
      setFormData({
        number: '',
        building: '',
        floor: '',
      });
    }

    setErrors({});
  }, [isOpen, initialData]);

  // Проверяем заполненность обязательных полей и корректность этажа
  const validate = () => {
    const newErrors = {};

    if (!formData.number.trim()) {
      newErrors.number = 'Укажите номер аудитории';
    }
    if (!formData.building.trim()) {
      newErrors.building = 'Укажите корпус';
    }
    if (formData.floor === '' || Number.isNaN(Number(formData.floor))) {
      newErrors.floor = 'Укажите корректный этаж';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Отправка формы после успешной валидации
  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    onSave?.({
      number: formData.number.trim(),
      building: formData.building.trim(),
      floor: Number(formData.floor),
    });
  };

  // Обновляем поле и снимаем ошибку по нему при вводе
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
      title={initialData ? 'Редактировать аудиторию' : 'Добавить аудиторию'}
      subtitle="Укажите номер аудитории, корпус и этаж для справочника"
    >
      <form onSubmit={handleSubmit}>
        <div className="modal-form-grid">
          {/* Номер аудитории */}
          <div className="m-form-group">
            <label htmlFor="room-number">Номер аудитории</label>
            <input
              id="room-number"
              type="text"
              className={`m-input ${errors.number ? 'm-input-error' : ''}`}
              placeholder="Например, 305 или А-214"
              value={formData.number}
              onChange={(e) => handleChange('number', e.target.value)}
            />
            {errors.number && <span className="field-error-text">{errors.number}</span>}
          </div>

          {/* Корпус */}
          <div className="m-form-group">
            <label htmlFor="room-building">Корпус</label>
            <input
              id="room-building"
              type="text"
              className={`m-input ${errors.building ? 'm-input-error' : ''}`}
              placeholder="Например, Главный корпус или Корпус Б"
              value={formData.building}
              onChange={(e) => handleChange('building', e.target.value)}
            />
            {errors.building && <span className="field-error-text">{errors.building}</span>}
          </div>

          {/* Этаж */}
          <div className="m-form-group">
            <label htmlFor="room-floor">Этаж</label>
            <input
              id="room-floor"
              type="number"
              className={`m-input ${errors.floor ? 'm-input-error' : ''}`}
              placeholder="Например, 3"
              value={formData.floor}
              onChange={(e) => handleChange('floor', e.target.value)}
            />
            {errors.floor && <span className="field-error-text">{errors.floor}</span>}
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