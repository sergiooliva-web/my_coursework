import { Link, useParams } from 'react-router-dom';

const MOCK_REPAIRS = [
  {
    id: 1,
    createdAt: '24.11.2026',
    description: 'Не включается: диагностика блока питания',
    subtext: 'Заявка № РМ-2026-031 · Диагностика',
    completedAt: '',
    cost: '',
    status: 'Открыт',
  },
  {
    id: 2,
    createdAt: '11.03.2025',
    description: 'Перегрев процессора, замена термопасты',
    subtext: 'Заявка № РМ-2025-014 · Обслуживание завершено',
    completedAt: '13.03.2025',
    cost: '2 500 руб.',
    status: 'Закрыт',
  },
  {
    id: 3,
    createdAt: '18.09.2024',
    description: 'Неисправность SSD, замена накопителя',
    subtext: 'Заявка № РМ-2024-028 · Накопитель заменён',
    completedAt: '20.09.2024',
    cost: '6 800 руб.',
    status: 'Закрыт',
  },
];

export default function EquipmentDetailPage() {
  const { id } = useParams();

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
          <h1>Карточка техники: Инв. № 104582</h1>
          <p className="page-subtitle">Информация об оборудовании и история обслуживания</p>
        </div>

        <div className="detail-actions">
          <select className="filter-select" defaultValue="В ремонте">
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
            <span className="detail-value">Системный блок Intel Core i5</span>
          </div>

          <div className="detail-field">
            <span className="detail-label">Категория</span>
            <span className="detail-value">Системный блок</span>
          </div>

          <div className="detail-field">
            <span className="detail-label">Аудитория</span>
            <span className="detail-value">Ауд. 305 (Главный корпус)</span>
          </div>

          <div className="detail-field">
            <span className="detail-label">Ответственный</span>
            <span className="detail-value">Петров А.С.</span>
          </div>

          <div className="detail-field">
            <span className="detail-label">Дата ввода</span>
            <span className="detail-value">12.02.2023</span>
          </div>

          <div className="detail-field">
            <span className="detail-label">Стоимость</span>
            <span className="detail-value">62 000 руб.</span>
          </div>

          <div className="detail-field">
            <span className="detail-label">Статус</span>
            <div>
              <span className="status-pill status-orange">
                <span className="status-dot" />
                В ремонте
              </span>
            </div>
          </div>

          <div className="detail-field">
            <span className="detail-label">Инвентарный номер</span>
            <span className="detail-value">104582 (ID #{id})</span>
          </div>
        </div>
      </div>

      {/* Секция «История ремонтов» */}
      <div className="repairs-section-header">
        <div className="repairs-title-wrap">
          <h2>История ремонтов</h2>
          <span className="count-badge">{MOCK_REPAIRS.length}</span>
        </div>
        <span className="open-repairs-note">1 открытая заявка</span>
      </div>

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
              {MOCK_REPAIRS.map((rep) => (
                <tr key={rep.id}>
                  <td className="text-muted">{rep.createdAt}</td>
                  <td>
                    <div className="equip-title-link" style={{ cursor: 'default' }}>
                      {rep.description}
                    </div>
                    <div className="equip-specs">{rep.subtext}</div>
                  </td>
                  <td className="text-muted">{rep.completedAt}</td>
                  <td className="text-muted" style={{ fontWeight: 500 }}>{rep.cost}</td>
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