import { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getEquipmentList, updateEquipmentStatus } from '../api/equipmentApi';
import { getRepairsList, createRepair } from '../api/repairsApi';

export default function EquipmentDetailPage() {
  // Получаем id единицы техники из адресной строки (/equipment/:id)
  const { id } = useParams();

  // Состояния для карточки техники и списка ремонтов по ней
  const [equipment, setEquipment] = useState(null);
  const [repairs, setRepairs] = useState([]);

  // Состояния модального окна создания заявки на ремонт
  const [isRepairModalOpen, setIsRepairModalOpen] = useState(false);
  const [description, setDescription] = useState('');
  const [cost, setCost] = useState('');
  const [status, setStatus] = useState('Открыт');

  // Загружаем данные техники и историю её ремонтов при смене id
  useEffect(() => {
    const loadDetails = async () => {
      try {
        const [equipList, repairsList] = await Promise.all([
          getEquipmentList(),
          getRepairsList(),
        ]);

        // Ищем нужную запись по id из URL (если не найдена — берём первую для примера)
        const found =
          equipList.find((item) => String(item.id) === String(id)) ||
          equipList[0] ||
          null;

        setEquipment(found);

        // Фильтруем заявки на ремонт, относящиеся к выбранной единице техники
        if (found) {
          const itemRepairs = repairsList.filter(
            (rep) => Number(rep.equipment_id) === Number(found.id)
          );
          setRepairs(itemRepairs);
        } else {
          setRepairs([]);
        }
      } catch (err) {
        alert(err.message || 'Ошибка при загрузке карточки оборудования');
      }
    };

    loadDetails();
  }, [id]);

  // Смена статуса самой единицы техники (Ф-08: ADMIN и OPERATOR; ACCOUNTANT получит alert 403)
  const handleStatusChange = async (e) => {
    const nextStatus = e.target.value;
    if (!equipment || !nextStatus) return;

    try {
      const updated = await updateEquipmentStatus(equipment.id, nextStatus);
      setEquipment((prev) => ({ ...prev, ...updated }));
    } catch (err) {
      alert(err.message || 'Ошибка при изменении статуса техники');
    }
  };

  // Добавление новой заявки на ремонт (Ф-11: ADMIN и OPERATOR; ACCOUNTANT получит alert 403)
  const handleAddRepair = async (e) => {
    e.preventDefault();
    if (!equipment || !description.trim()) return;

    const payload = {
      equipment_id: equipment.id,
      created_at: new Date().toISOString().slice(0, 10),
      completed_at: status === 'Закрыт' ? new Date().toISOString().slice(0, 10) : null,
      description: description.trim(),
      cost: cost !== '' ? Number(cost) : null,
      status,
    };

    try {
      const createdRepair = await createRepair(payload);

      setRepairs((prev) => {
        const nextRepairs = [...prev, createdRepair];
        console.log('[EquipmentDetailPage] Добавлена заявка на ремонт (в конец списка):', nextRepairs);
        return nextRepairs;
      });

      setDescription('');
      setCost('');
      setStatus('Открыт');
      setIsRepairModalOpen(false);
    } catch (err) {
      alert(err.message || 'Ошибка при создании заявки на ремонт');
    }
  };

  // Определяем класс бейджа в зависимости от статуса техники
  const getStatusClass = (itemStatus) => {
    if (itemStatus === 'Исправна') return 'status-pill status-green';
    if (itemStatus === 'В ремонте') return 'status-pill status-orange';
    return 'status-pill status-gray';
  };

  // Считаем количество открытых заявок на ремонт
  const openRepairsCount = repairs.filter((rep) => rep.status === 'Открыт').length;

  // Если данные ещё не загружены, показываем простой индикатор
  if (!equipment) {
    return <div>Загрузка данных об оборудовании...</div>;
  }

  return (
    <div>
      {/* Хлебные крошки */}
      <div className="breadcrumbs">
        <Link to="/" className="crumb-link">Реестр техники</Link>
        <span className="crumb-sep"></span>
        <span className="crumb-current">Карточка техники</span>
      </div>

      {/* Заголовок и кнопки действий */}
      <div className="page-header">
        <div>
          <h1>Карточка техники: Инв. № {equipment.inventory_number}</h1>
          <p className="page-subtitle">Информация об оборудовании и история обслуживания</p>
        </div>

        <div className="detail-actions">
          {/* Выпадающий список смены статуса оборудования */}
          <select
            className="filter-select"
            value={equipment.status}
            onChange={handleStatusChange}
          >
            <option value="" disabled>Изменить статус</option>
            <option value="Исправна">Исправна</option>
            <option value="В ремонте">В ремонте</option>
            <option value="Списана">Списана</option>
          </select>

          <button
            type="button"
            className="btn btn-primary"
            onClick={() => setIsRepairModalOpen(true)}
          >
            Заявка на ремонт
          </button>
        </div>
      </div>

      {/* Блок «Основная информация» */}
      <div className="detail-card">
        <div className="detail-card-header">
          <h2>Основная информация</h2>
        </div>

        <div className="detail-info-grid">
          <div className="detail-field">
            <span className="detail-label">Наименование</span>
            <span className="detail-value">{equipment.name}</span>
          </div>

          <div className="detail-field">
            <span className="detail-label">Категория</span>
            <span className="detail-value">{equipment.category}</span>
          </div>

          <div className="detail-field">
            <span className="detail-label">Аудитория</span>
            <span className="detail-value">{equipment.room || '—'}</span>
          </div>

          <div className="detail-field">
            <span className="detail-label">Ответственный</span>
            <span className="detail-value">{equipment.responsible || 'Не назначен'}</span>
          </div>

          <div className="detail-field">
            <span className="detail-label">Дата ввода</span>
            <span className="detail-value">{equipment.purchase_date || '—'}</span>
          </div>

          <div className="detail-field">
            <span className="detail-label">Стоимость</span>
            <span className="detail-value">
              {equipment.cost
                ? `${Number(equipment.cost).toLocaleString('ru-RU')} руб.`
                : '—'}
            </span>
          </div>

          <div className="detail-field">
            <span className="detail-label">Статус</span>
            <div>
              <span className={getStatusClass(equipment.status)}>
                <span className="status-dot" />
                {equipment.status}
              </span>
            </div>
          </div>

          <div className="detail-field">
            <span className="detail-label">Инвентарный номер</span>
            <span className="detail-value">
              {equipment.inventory_number} (ID #{equipment.id})
            </span>
          </div>
        </div>
      </div>

      {/* Секция «История ремонтов» */}
      <div className="repairs-section-header">
        <div className="repairs-title-wrap">
          <h2>История ремонтов</h2>
          <span className="count-badge">{repairs.length}</span>
        </div>
        <span className="open-repairs-note">
          {openRepairsCount} открытых заявок
        </span>
      </div>

      {/* Таблица заявок на ремонт для выбранной единицы техники */}
      <div className="table-card">
        <div className="table-scroll">
          <table className="equipment-table">
            <thead>
              <tr>
                <th>Дата создания</th>
                <th>Описание неисправности</th>
                <th>Дата завершения</th>
                <th>Стоимость</th>
                <th style={{ textAlign: 'right' }}>Статус</th>
              </tr>
            </thead>
            <tbody>
              {repairs.map((rep) => (
                <tr key={rep.id}>
                  <td className="text-muted">{rep.created_at}</td>
                  <td>
                    <div className="equip-title-link" style={{ cursor: 'default' }}>
                      {rep.description}
                    </div>
                  </td>
                  <td className="text-muted">{rep.completed_at || '—'}</td>
                  <td className="text-muted" style={{ fontWeight: 500 }}>
                    {rep.cost !== null && rep.cost !== undefined
                      ? `${Number(rep.cost).toLocaleString('ru-RU')} руб.`
                      : '—'}
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    <span
                      className={
                        rep.status === 'Открыт'
                          ? 'status-pill status-orange'
                          : 'status-pill status-green'
                      }
                    >
                      <span className="status-dot" />
                      {rep.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Модальное окно создания заявки на ремонт */}
      {isRepairModalOpen && (
        <div className="modal-backdrop" onClick={() => setIsRepairModalOpen(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Новая заявка на ремонт</h3>
              <button
                type="button"
                className="modal-close"
                onClick={() => setIsRepairModalOpen(false)}
              >
                ×
              </button>
            </div>

            <form onSubmit={handleAddRepair} className="modal-form">
              <div className="form-group">
                <label className="form-label">Описание неисправности</label>
                <input
                  type="text"
                  className="form-input"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Например: не включается блок питания"
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Стоимость, руб.</label>
                <input
                  type="number"
                  min="0"
                  step="any"
                  className="form-input"
                  value={cost}
                  onChange={(e) => setCost(e.target.value)}
                  placeholder="0"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Статус заявки</label>
                <select
                  className="filter-select"
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                >
                  <option value="Открыт">Открыт</option>
                  <option value="Закрыт">Закрыт</option>
                </select>
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setIsRepairModalOpen(false)}
                >
                  Отмена
                </button>
                <button type="submit" className="btn btn-primary">
                  Сохранить заявку
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}