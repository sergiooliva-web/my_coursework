import { useState } from 'react';
import { Link } from 'react-router-dom';

const INITIAL_ROWS = [
  {
    id: 1,
    inv: '104582',
    name: 'Системный блок Intel Core i5',
    specs: 'Стоимость: 62 000 руб.',
    category: 'Системный блок',
    room: 'А-301',
    responsible: 'Петров А.С.',
    status: 'В ремонте',
    date: '12.02.2023',
  },
];

export default function EquipmentListPage() {
  const [rows, setRows] = useState(INITIAL_ROWS);

  const getStatusClass = (status) => {
    if (status === 'Исправна') return 'status-pill status-green';
    if (status === 'В ремонте') return 'status-pill status-orange';
    return 'status-pill status-gray';
  };

  const handleAddPlaceholder = () => {
    const newRow = {
      id: Date.now(),
      inv: 'УКТ-000147',
      name: 'Новая единица техники',
      specs: 'Стоимость: 54 000 руб.',
      category: 'Системный блок',
      room: 'А-301',
      responsible: 'Иванов И.П.',
      status: 'Исправна',
      date: new Date().toLocaleDateString('ru-RU'),
    };
    setRows((prev) => [newRow, ...prev]);
  };

  return (
    <div>
      {/* Хлебные крошки */}
      <div className="breadcrumbs">
        <span>Учет оборудования</span>
        <span className="crumb-sep"></span>
        <span className="crumb-current">Реестр техники</span>
      </div>

      {/* Заголовок страницы */}
      <div className="page-header">
        <div>
          <h1>Реестр компьютерной техники</h1>
          <p className="page-subtitle">Вся техника университета — в одном реестре</p>
        </div>
        <button className="btn btn-primary" onClick={handleAddPlaceholder}>
          Добавить технику
        </button>
      </div>

      {/* Панель поиска и фильтров */}
      <div className="filter-bar">
        <div className="search-input-wrap">
          <input
            type="text"
            className="search-input"
            placeholder="Поиск по инвентарному номеру или названию"
          />
        </div>

        <select className="filter-select">
          <option value="">Аудитория</option>
        </select>

        <select className="filter-select">
          <option value="">Статус</option>
        </select>

        <select className="filter-select">
          <option value="">Ответственный</option>
        </select>
      </div>

      {/* Таблица */}
      <div className="table-card">
        <div className="table-scroll">
          <table className="equipment-table">
            <thead>
              <tr>
                <th>
                  <span className="th-sort">Инв. номер</span>
                </th>
                <th>Наименование</th>
                <th>Категория</th>
                <th>Аудитория</th>
                <th>Ответственный</th>
                <th>Статус</th>
                <th>Дата проверки</th>
                <th style={{ textAlign: 'right' }}>Действия</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((item) => (
                <tr key={item.id}>
                  <td className="inv-cell">{item.inv}</td>
                  <td>
                    <Link to={`/equipment/${item.id}`} className="equip-title-link">
                      {item.name}
                    </Link>
                    <div className="equip-specs">{item.specs}</div>
                  </td>
                  <td className="text-muted">{item.category}</td>
                  <td>
                    <span className="room-badge">{item.room}</span>
                  </td>
                  <td className="text-muted">{item.responsible}</td>
                  <td>
                    <span className={getStatusClass(item.status)}>
                      <span className="status-dot" />
                      {item.status}
                    </span>
                  </td>
                  <td className="text-muted">{item.date}</td>
                  <td>
                    <div className="row-actions">
                      <Link
                        to={`/equipment/${item.id}`}
                        className="action-icon"
                        title="Просмотр / Редактировать"
                      >
                        Открыть
                      </Link>
                      <button className="action-icon" title="Отправить в ремонт">
                        В ремонт
                      </button>
                      <button className="action-icon" title="Удалить">
                        Удалить
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Подвал таблицы и пагинация */}
        <div className="table-footer">
          <div className="table-info">Показано 1–{rows.length} из 15</div>

          <div className="table-pagination-controls">
            <select className="page-size-select" defaultValue="5">
              <option value="5">По 5 на странице</option>
              <option value="10">По 10 на странице</option>
              <option value="20">По 20 на странице</option>
            </select>

            <div className="pagination-buttons">
              <button className="page-btn" disabled>
                Назад
              </button>
              <button className="page-btn active">1</button>
              <button className="page-btn">2</button>
              <button className="page-btn">3</button>
              <button className="page-btn">
                Вперёд
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}