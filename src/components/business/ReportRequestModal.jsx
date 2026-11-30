import { useState, useEffect, useRef } from 'react';
// Подключаем базовую оболочку модального окна без иконочных библиотек
import Modal from '../ui/Modal';

// Доступные виды отчётов
const REPORT_TYPES = [
  'Инвентаризационная ведомость',
  'Отчёт по затратам',
];

// Доступные форматы выгрузки файла
const EXPORT_FORMATS = ['XLSX', 'DOCX'];

// Модальное окно формирования и скачивания отчёта:
// задаёт период (с / по), вид отчёта и формат файла (XLSX или DOCX)
export default function ReportRequestModal({
  isOpen,
  onClose,
  onGenerate,
}) {
  // Состояние параметров запроса отчёта
  const [formData, setFormData] = useState({
    date_from: '',
    date_to: '',
    report_type: REPORT_TYPES[0],
    format: EXPORT_FORMATS[0],
  });

  // Сообщения об ошибках валидации
  const [errors, setErrors] = useState({});

  // Отслеживаем переход isOpen из false в true, чтобы сбрасывать форму только при открытии
  const wasOpenRef = useRef(false);

  useEffect(() => {
    const justOpened = isOpen && !wasOpenRef.current;
    wasOpenRef.current = isOpen;

    if (!justOpened) return;

    const today = new Date().toISOString().slice(0, 10);
    const monthAgoDate = new Date();
    monthAgoDate.setMonth(monthAgoDate.getMonth() - 1);
    const monthAgo = monthAgoDate.toISOString().slice(0, 10);

    setFormData({
      date_from: monthAgo,
      date_to: today,
      report_type: REPORT_TYPES[0],
      format: EXPORT_FORMATS[0],
    });
    setErrors({});
  }, [isOpen]);

  // Проверяем корректность дат и выбранных параметров перед формированием отчёта
  const validate = () => {
    const newErrors = {};

    if (!formData.date_from) {
      newErrors.date_from = 'Укажите дату начала периода';
    }
    if (!formData.date_to) {
      newErrors.date_to = 'Укажите дату окончания периода';
    }
    if (formData.date_from && formData.date_to && formData.date_from > formData.date_to) {
      newErrors.date_to = 'Дата «до» не может быть раньше даты «от»';
    }
    if (!REPORT_TYPES.includes(formData.report_type)) {
      newErrors.report_type = 'Выберите вид отчёта';
    }
    if (!EXPORT_FORMATS.includes(formData.format)) {
      newErrors.format = 'Выберите формат файла';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Отправляем параметры запроса отчёта вызывающему компоненту
  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    onGenerate?.({
      date_from: formData.date_from,
      date_to: formData.date_to,
      report_type: formData.report_type,
      format: formData.format,
    });
  };

  // Обновляем выбранное поле и сбрасываем связанную ошибку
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
      title="Формирование отчёта"
      subtitle="Выберите период, вид отчёта и формат для скачивания"
    >
      <form onSubmit={handleSubmit}>
        <div className="modal-form-grid">
          {/* Дата отчёта ОТ */}
          <div className="m-form-group">
            <label htmlFor="report-date-from">Дата отчёта от</label>
            <input
              id="report-date-from"
              type="date"
              className={`m-input ${errors.date_from ? 'm-input-error' : ''}`}
              value={formData.date_from}
              onChange={(e) => handleChange('date_from', e.target.value)}
            />
            {errors.date_from && (
              <span className="field-error-text">{errors.date_from}</span>
            )}
          </div>

          {/* Дата отчёта ДО */}
          <div className="m-form-group">
            <label htmlFor="report-date-to">Дата отчёта до</label>
            <input
              id="report-date-to"
              type="date"
              className={`m-input ${errors.date_to ? 'm-input-error' : ''}`}
              value={formData.date_to}
              onChange={(e) => handleChange('date_to', e.target.value)}
            />
            {errors.date_to && <span className="field-error-text">{errors.date_to}</span>}
          </div>

          {/* Вид отчёта */}
          <div className="m-form-group">
            <label htmlFor="report-type">Вид отчёта</label>
            <select
              id="report-type"
              className={`m-input ${errors.report_type ? 'm-input-error' : ''}`}
              value={formData.report_type}
              onChange={(e) => handleChange('report_type', e.target.value)}
            >
              {REPORT_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
            {errors.report_type && (
              <span className="field-error-text">{errors.report_type}</span>
            )}
          </div>

          {/* Формат для скачивания (XLSX / DOCX) */}
          <div className="m-form-group">
            <label htmlFor="report-format">Формат файла</label>
            <select
              id="report-format"
              className={`m-input ${errors.format ? 'm-input-error' : ''}`}
              value={formData.format}
              onChange={(e) => handleChange('format', e.target.value)}
            >
              {EXPORT_FORMATS.map((fmt) => (
                <option key={fmt} value={fmt}>
                  {fmt}
                </option>
              ))}
            </select>
            {errors.format && <span className="field-error-text">{errors.format}</span>}
          </div>
        </div>

        <div className="modal-footer">
          <button type="button" className="btn btn-secondary" onClick={onClose}>
            Отмена
          </button>
          <button type="submit" className="btn btn-primary">
            Скачать ({formData.format})
          </button>
        </div>
      </form>
    </Modal>
  );
}