import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
// Подключаем функции получения данных из слоя API
import { getEquipmentList } from '../api/equipmentApi';
import EquipmentFormModal from '../components/business/EquipmentFormModal';

export default function EquipmentListPage() {
    // Состояние для хранения строк таблицы реестра техники
    const [rows, setRows] = useState([]);

    const [isAddModalOpen, setIsAddModalOpen] = useState(false);

    // Загружаем данные из API при первом открытии страницы
    useEffect(() => {
        const loadEquipment = async () => {
            const equipRes = await getEquipmentList();

            // Приводим поля из JSON-файла к формату строк таблицы
            const formattedRows = equipRes.map((item) => ({
                id: item.id,
                inv: item.inventory_number || item.inv || '—',
                name: item.name,
                specs: item.cost
                    ? `Стоимость: ${Number(item.cost).toLocaleString('ru-RU')} руб.`
                    : item.specs || '',
                category: item.category,
                room: item.room || '—',
                responsible: item.responsible || 'Не назначен',
                status: item.status,
                date: item.purchase_date || item.date || '—',
            }));

            setRows(formattedRows);
        };

        loadEquipment();
    }, []);

    // Определяем CSS-класс цветной плашки в зависимости от статуса техники
    const getStatusClass = (status) => {
        if (status === 'Исправна') return 'status-pill status-green';
        if (status === 'В ремонте') return 'status-pill status-orange';
        return 'status-pill status-gray';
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
                <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => setIsAddModalOpen(true)}
                >
                    Добавить технику
                </button>
            </div>

            {/* Таблица реестра техники */}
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
                    <div className="table-info">
                        Показано 1–{rows.length} из {rows.length}
                    </div>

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
            {/* Модальное окно */}
            <EquipmentFormModal
                isOpen={isAddModalOpen}
                onClose={() => setIsAddModalOpen(false)}
            />
        </div>
    );
}