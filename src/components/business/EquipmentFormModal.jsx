import { useState, useEffect, useRef } from 'react';
// Подключаем базовую оболочку модального окна
import Modal from '../ui/Modal';

// Модальное окно создания и редактирования единицы техники:
// принимает справочники аудиторий (rooms) и ответственных лиц (responsibles)
export default function EquipmentFormModal({
  isOpen,
  onClose,
  onSave,
  initialData = null,
  rooms = [],
  responsibles = [],
}) {
  // Основное состояние полей формы
  const [formData, setFormData] = useState({
    inventory_number: '',
    name: '',
    category: 'Системный блок',
    purchase_date: '',
    cost: '',
    room_id: '',
    responsible_person_id: '',
    status: 'Исправна',
  });

  // Состояние сообщений об ошибках валидации по каждому полю
  const [errors, setErrors] = useState({});

  // Храним прошлое значение isOpen, чтобы сбрасывать/заполнять форму только в момент открытия
  const wasOpenRef = useRef(false);

  // Заполняем форму только при переходе isOpen из false в true,
  // чтобы новые ссылки на rooms/responsibles или initialData не вызывали цикл рендеров
  useEffect(() => {
    const justOpened = isOpen && !wasOpenRef.current;
    wasOpenRef.current = isOpen;

    if (!justOpened) return;

    if (initialData) {
      setFormData({
        inventory_number: initialData.inventory_number || '',
        name: initialData.name || '',
        category: initialData.category || 'Системный блок',
        purchase_date: initialData.purchase_date || '',
        cost: initialData.cost ?? '',
        room_id: initialData.room_id || (rooms[0]?.id ?? ''),
        responsible_person_id:
          initialData.responsible_person_id || (responsibles[0]?.id ?? ''),
        status: initialData.status || 'Исправна',
      });
    } else {
      setFormData({
        inventory_number: '',
        name: '',
        category: 'Системный блок',
        purchase_date: new Date().toISOString().slice(0, 10),
        cost: '',
        room_id: rooms[0]?.id ?? '',
        responsible_person_id: responsibles[0]?.id ?? '',
        status: 'Исправна',
      });
    }

    // Сбрасываем прошлые ошибки при открытии окна
    setErrors({});
  }, [isOpen, initialData, rooms, responsibles]);

  // Проверяем обязательные поля и корректность числовых значений перед сохранением
  const validate = () => {
    const newErrors = {};

    if (!formData.inventory_number.trim()) {
      newErrors.inventory_number = 'Обязательное поле';
    }
    if (!formData.name.trim()) {
      newErrors.name = 'Обязательное поле';
    }
    if (!formData.purchase_date) {
      newErrors.purchase_date = 'Укажите дату покупки';
    }
    if (formData.cost === '' || Number(formData.cost) <= 0) {
      newErrors.cost = 'Укажите корректную стоимость';
    }
    if (!formData.room_id) {
      newErrors.room_id = 'Выберите аудиторию';
    }
    if (!formData.responsible_person_id) {
      newErrors.responsible_person_id = 'Выберите ответственного';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Обработка отправки формы
  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    // Приводим стоимость к числу перед передачей в обработчик сохранения
    onSave?.({
      ...formData,
      cost: Number(formData.cost),
    });
  };

  // Обновляем значение поля и очищаем ошибку по нему при исправлении ввода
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
      title={initialData ? 'Редактирование единицы техники' : 'Добавление единицы техники'}
      subtitle={
        initialData
          ? 'Измените необходимые характеристики оборудования'
          : 'Заполните данные для добавления оборудования в реестр'
      }
    >
      <form onSubmit={handleSubmit}>
        <div className="modal-form-grid">
          {/* Инвентарный номер */}
          <div className="m-form-group">
            <label>Инвентарный номер</label>
            <input
              type="text"
              className={`m-input ${errors.inventory_number ? 'm-input-error' : ''}`}
              placeholder="Например, УКТ-000147"
              value={formData.inventory_number}
              onChange={(e) => handleChange('inventory_number', e.target.value)}
            />
            {errors.inventory_number && (
              <span className="field-error-text">{errors.inventory_number}</span>
            )}
          </div>

          {/* Наименование */}
          <div className="m-form-group">
            <label>Наименование</label>
            <input
              type="text"
              className={`m-input ${errors.name ? 'm-input-error' : ''}`}
              placeholder="Системный блок HP ProDesk"
              value={formData.name}
              onChange={(e) => handleChange('name', e.target.value)}
            />
            {errors.name && <span className="field-error-text">{errors.name}</span>}
          </div>

          {/* Категория оборудования */}
          <div className="m-form-group">
            <label>Категория</label>
            <select
              className="m-input"
              value={formData.category}
              onChange={(e) => handleChange('category', e.target.value)}
            >
              <option value="Системный блок">Системный блок</option>
              <option value="Монитор">Монитор</option>
              <option value="Ноутбук">Ноутбук</option>
              <option value="Моноблок">Моноблок</option>
              <option value="Проектор">Проектор</option>
              <option value="Оргтехника">Оргтехника</option>
            </select>
          </div>

          {/* Дата покупки */}
          <div className="m-form-group">
            <label>Дата покупки</label>
            <input
              type="date"
              className={`m-input ${errors.purchase_date ? 'm-input-error' : ''}`}
              value={formData.purchase_date}
              onChange={(e) => handleChange('purchase_date', e.target.value)}
            />
            {errors.purchase_date && (
              <span className="field-error-text">{errors.purchase_date}</span>
            )}
          </div>

          {/* Стоимость */}
          <div className="m-form-group">
            <label>Стоимость (руб.)</label>
            <input
              type="number"
              className={`m-input ${errors.cost ? 'm-input-error' : ''}`}
              placeholder="54000"
              value={formData.cost}
              onChange={(e) => handleChange('cost', e.target.value)}
            />
            {errors.cost && <span className="field-error-text">{errors.cost}</span>}
          </div>

          {/* Аудитория из справочника rooms */}
          <div className="m-form-group">
            <label>Аудитория</label>
            <select
              className={`m-input ${errors.room_id ? 'm-input-error' : ''}`}
              value={formData.room_id}
              onChange={(e) => handleChange('room_id', e.target.value)}
            >
              <option value="">Выберите аудиторию</option>
              {rooms.map((r) => (
                <option key={r.id} value={r.id}>
                  Ауд. {r.number} ({r.building})
                </option>
              ))}
            </select>
            {errors.room_id && <span className="field-error-text">{errors.room_id}</span>}
          </div>

          {/* Ответственное лицо из справочника responsible_persons */}
          <div className="m-form-group">
            <label>Ответственное лицо</label>
            <select
              className={`m-input ${errors.responsible_person_id ? 'm-input-error' : ''}`}
              value={formData.responsible_person_id}
              onChange={(e) => handleChange('responsible_person_id', e.target.value)}
            >
              <option value="">Выберите ответственного</option>
              {responsibles.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.full_name}
                </option>
              ))}
            </select>
            {errors.responsible_person_id && (
              <span className="field-error-text">{errors.responsible_person_id}</span>
            )}
          </div>

          {/* Статус единицы техники */}
          <div className="m-form-group">
            <label>Статус</label>
            <select
              className="m-input"
              value={formData.status}
              onChange={(e) => handleChange('status', e.target.value)}
            >
              <option value="Исправна">Исправна</option>
              <option value="В ремонте">В ремонте</option>
              <option value="Списана">Списана</option>
            </select>
          </div>
        </div>

        {/* Кнопки сохранения и отмены */}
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