import { useState, useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
// Подключаем функции получения данных из слоя API
import { getEquipmentList, getRepairs } from '../api/equipmentApi';

export default function EquipmentDetailPage() {
  // Получаем id единицы техники из адресной строки (/equipment/:id)
  const { id } = useParams();

  // Состояния для карточки техники и списка ремонтов по ней
  const [equipment, setEquipment] = useState(null);
  const [repairs, setRepairs] = useState([]);

  // Загружаем данные техники и историю её ремонтов при смене id
  useEffect(() => {
    const loadDetails = async () => {
      const [equipList, repairsList] = await Promise.all([
        getEquipmentList(),
        getRepairs(),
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
    };

    loadDetails();
  }, [id]);

  // Определяем класс бейджа в зависимости от статуса техники
  const getStatusClass = (status) => {
    if (status === 'Исправна') return 'status-pill status-green';
    if (status === 'В ремонте') return 'status-pill status-orange';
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
          <select className="filter-select" defaultValue={equipment.status}>
            <option value="" disabled>Изменить статус</option>
            <option value="Исправна">Исправна</option>
            <option value="В ремонте">В ремонте</option>
            <option value="Списана">Списана</option>
          </select>

          <button className="btn btn-primary">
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
    </div>
  );
}