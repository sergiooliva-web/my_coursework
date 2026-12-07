import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getRooms } from '../api/roomsApi';
import { getResponsibles } from '../api/responsiblesApi';
import { getEquipmentList, createEquipment, deleteEquipment } from '../api/equipmentApi';
import EquipmentFormModal from '../components/business/EquipmentFormModal';
import ConfirmDeleteModal from '../components/business/ConfirmDeleteModal';

// Страница реестра компьютерной техники: поиск, фильтрация, пагинация, добавление и удаление записей
export default function EquipmentListPage() {
    // Основные списки для таблицы и фильтров
    const [equipment, setEquipment] = useState([]);
    const [rooms, setRooms] = useState([]);
    const [responsibles, setResponsibles] = useState([]);

    // Модальное окно добавления техники
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);

    // Поиск и фильтры
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedRoom, setSelectedRoom] = useState('');
    const [selectedStatus, setSelectedStatus] = useState('');
    const [selectedResponsible, setSelectedResponsible] = useState('');

    // Клиентская пагинация
    const [currentPage, setCurrentPage] = useState(1);
    const [pageSize, setPageSize] = useState(5);

    // Запись, выбранная для удаления через модальное окно подтверждения
    const [equipmentToDelete, setEquipmentToDelete] = useState(null);

    // Загружаем технику и справочники при открытии страницы
    useEffect(() => {
        let isMounted = true;

        async function loadEquipmentPageData() {
            try {
                const [equipmentList, roomsList, responsiblesList] = await Promise.all([
                    getEquipmentList(),
                    getRooms(),
                    getResponsibles(),
                ]);

                if (!isMounted) return;
                setEquipment(equipmentList || []);
                setRooms(roomsList || []);
                setResponsibles(responsiblesList || []);
            } catch (err) {
                if (!isMounted) return;
                alert(err.message || 'Не удалось загрузить данные реестра техники');
            }
        }

        loadEquipmentPageData();

        return () => {
            isMounted = false;
        };
    }, []);

    // Возвращаем на первую страницу при смене поиска, фильтров или размера страницы
    useEffect(() => {
        setCurrentPage(1);
    }, [searchQuery, selectedRoom, selectedStatus, selectedResponsible, pageSize]);

    // Создаём запись о технике и добавляем её в конец массива equipment
    const handleAddEquipment = async (formValues) => {
        const roomObj = rooms.find(
            (room) => String(room.id) === String(formValues.room_id)
        );
        const responsibleObj = responsibles.find(
            (person) => String(person.id) === String(formValues.responsible_person_id)
        );

        const payload = {
            ...formValues,
            inventory_number: String(formValues.inventory_number).trim(),
            name: String(formValues.name).trim(),
            cost: Number(formValues.cost),
            room: roomObj?.number ?? formValues.room ?? '',
            responsible: responsibleObj?.full_name ?? formValues.responsible ?? '',
        };

        try {
            const createdItem = await createEquipment(payload);

            setEquipment((prev) => {
                const nextList = [...prev, createdItem];
                console.log('[EquipmentListPage] Добавлена техника (в конец списка):', nextList);
                return nextList;
            });

            setIsAddModalOpen(false);
        } catch (err) {
            alert(err.message || 'Ошибка при добавлении техники');
        }
    };

    // Открываем модальное окно подтверждения удаления
    const handleRequestDeleteEquipment = (item) => {
        setEquipmentToDelete(item);
    };

    // Закрываем модальное окно подтверждения без удаления
    const handleCancelDeleteEquipment = () => {
        setEquipmentToDelete(null);
    };

    // Удаляем запись после подтверждения в модальном окне
    const handleConfirmDeleteEquipment = async () => {
        if (!equipmentToDelete) return;

        const targetId = equipmentToDelete.id;
        try {
            await deleteEquipment(targetId);
            setEquipment((prev) =>
                prev.filter((item) => String(item.id) !== String(targetId))
            );
            console.log('[EquipmentListPage] Подтверждено удаление техники id:', targetId);
            setEquipmentToDelete(null);
        } catch (err) {
            alert(err.message || 'Ошибка при удалении техники');
            setEquipmentToDelete(null);
        }
    };

    // Класс цветной плашки в зависимости от статуса техники
    const getStatusClass = (status) => {
        if (status === 'Исправна') return 'status-pill status-green';
        if (status === 'В ремонте') return 'status-pill status-orange';
        return 'status-pill status-gray';
    };

    // Списки значений для фильтров
    const roomOptions = [...new Set(equipment.map((item) => item.room).filter(Boolean))];
    const statusOptions = [...new Set(equipment.map((item) => item.status).filter(Boolean))];
    const responsibleOptions = [
        ...new Set(equipment.map((item) => item.responsible).filter(Boolean)),
    ];

    // Поиск активируется от 3 символов по инвентарному номеру или наименованию
    const normalizedQuery = searchQuery.trim().toLowerCase();
    const isSearchActive = normalizedQuery.length >= 3;

    const filteredEquipment = equipment.filter((item) => {
        if (isSearchActive) {
            const matchesInv = String(item.inventory_number || item.inv || '')
                .toLowerCase()
                .includes(normalizedQuery);
            const matchesName = String(item.name || '')
                .toLowerCase()
                .includes(normalizedQuery);

            if (!matchesInv && !matchesName) return false;
        }

        if (selectedRoom && item.room !== selectedRoom) return false;
        if (selectedStatus && item.status !== selectedStatus) return false;
        if (selectedResponsible && item.responsible !== selectedResponsible) return false;

        return true;
    });

    // Расчёт страниц и срез текущей страницы
    const totalItems = filteredEquipment.length;
    const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
    const safeCurrentPage = Math.min(currentPage, totalPages);

    const startIndex = (safeCurrentPage - 1) * pageSize;
    const paginatedEquipment = filteredEquipment.slice(startIndex, startIndex + pageSize);

    // Форматирование строк для таблицы
    const formattedRows = paginatedEquipment.map((item) => ({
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

    const shownFrom = totalItems === 0 ? 0 : startIndex + 1;
    const shownTo = Math.min(startIndex + paginatedEquipment.length, totalItems);
    const pageNumbers = Array.from({ length: totalPages }, (_, index) => index + 1);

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

            {/* Панель поиска и фильтров */}
            <div className="filter-bar">
                <div className="search-input-wrap">
                    <svg
                        width="18"
                        height="18"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        className="search-icon"
                        aria-hidden="true"
                    >
                        <circle cx="11" cy="11" r="8" />
                        <line x1="21" y1="21" x2="16.65" y2="16.65" />
                    </svg>
                    <input
                        type="text"
                        className="search-input"
                        value={searchQuery}
                        onChange={(e) => {
                            const nextValue = e.target.value;
                            setSearchQuery(nextValue);
                            console.log('[EquipmentList] Поиск:', nextValue);
                        }}
                        placeholder="Поиск по инвентарному номеру или названию (от 3 символов)"
                    />
                </div>

                <select
                    className="filter-select"
                    value={selectedRoom}
                    onChange={(e) => {
                        setSelectedRoom(e.target.value);
                        console.log('[EquipmentList] Фильтр по аудитории:', e.target.value);
                    }}
                >
                    <option value="">Аудитория</option>
                    {roomOptions.map((room) => (
                        <option key={room} value={room}>
                            {room}
                        </option>
                    ))}
                </select>

                <select
                    className="filter-select"
                    value={selectedStatus}
                    onChange={(e) => {
                        setSelectedStatus(e.target.value);
                        console.log('[EquipmentList] Фильтр по статусу:', e.target.value);
                    }}
                >
                    <option value="">Статус</option>
                    {statusOptions.map((status) => (
                        <option key={status} value={status}>
                            {status}
                        </option>
                    ))}
                </select>

                <select
                    className="filter-select"
                    value={selectedResponsible}
                    onChange={(e) => {
                        setSelectedResponsible(e.target.value);
                        console.log('[EquipmentList] Фильтр по ответственному:', e.target.value);
                    }}
                >
                    <option value="">Ответственный</option>
                    {responsibleOptions.map((person) => (
                        <option key={person} value={person}>
                            {person}
                        </option>
                    ))}
                </select>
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
                            {formattedRows.map((item) => (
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
                                                <img src="/icons/settings.png" alt="Открыть" />
                                            </Link>
                                            <button
                                                type="button"
                                                className="action-icon"
                                                title="Отправить в ремонт"
                                            >
                                                <img src="/icons/construction.png" alt="Отправить в ремонт" />
                                            </button>
                                            <button
                                                type="button"
                                                className="action-icon"
                                                title="Удалить"
                                                onClick={() => handleRequestDeleteEquipment(item)}
                                            >
                                                <img src="/icons/delete.png" alt="Удалить" />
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
                        Показано {shownFrom}–{shownTo} из {totalItems}
                    </div>

                    <div className="table-pagination-controls">
                        <select
                            className="page-size-select"
                            value={pageSize}
                            onChange={(e) => {
                                const nextSize = Number(e.target.value);
                                setPageSize(nextSize);
                                console.log('[EquipmentList] Размер страницы:', nextSize);
                            }}
                        >
                            <option value={5}>По 5 на странице</option>
                            <option value={10}>По 10 на странице</option>
                            <option value={20}>По 20 на странице</option>
                        </select>

                        <div className="pagination-buttons">
                            <button
                                type="button"
                                className="page-btn"
                                disabled={safeCurrentPage <= 1}
                                onClick={() => {
                                    const prevPage = Math.max(1, safeCurrentPage - 1);
                                    setCurrentPage(prevPage);
                                    console.log('[EquipmentList] Страница:', prevPage);
                                }}
                            >
                                Назад
                            </button>

                            {pageNumbers.map((page) => (
                                <button
                                    key={page}
                                    type="button"
                                    className={page === safeCurrentPage ? 'page-btn active' : 'page-btn'}
                                    onClick={() => {
                                        setCurrentPage(page);
                                        console.log('[EquipmentList] Страница:', page);
                                    }}
                                >
                                    {page}
                                </button>
                            ))}

                            <button
                                type="button"
                                className="page-btn"
                                disabled={safeCurrentPage >= totalPages}
                                onClick={() => {
                                    const nextPage = Math.min(totalPages, safeCurrentPage + 1);
                                    setCurrentPage(nextPage);
                                    console.log('[EquipmentList] Страница:', nextPage);
                                }}
                            >
                                Вперёд
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Модальное окно добавления техники */}
            <EquipmentFormModal
                isOpen={isAddModalOpen}
                onClose={() => setIsAddModalOpen(false)}
                onSave={handleAddEquipment}
                rooms={rooms}
                responsibles={responsibles}
            />

            {/* Модальное окно подтверждения удаления единицы техники */}
            <ConfirmDeleteModal
                isOpen={Boolean(equipmentToDelete)}
                onClose={handleCancelDeleteEquipment}
                onConfirm={handleConfirmDeleteEquipment}
                title="Подтверждение удаления"
                subtitle="Проверьте данные записи перед удалением из реестра"
                message={
                    equipmentToDelete && (
                        <p>
                            Вы действительно хотите удалить единицу техники{' '}
                            <strong>{equipmentToDelete.name}</strong> (инв. №{' '}
                            {equipmentToDelete.inventory_number || equipmentToDelete.inv || '—'})?
                        </p>
                    )
                }
                confirmText="Удалить"
                cancelText="Отмена"
            />
        </div>
    );
}