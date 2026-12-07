import { useState, useEffect } from 'react';
import RoomFormModal from '../components/business/RoomFormModal';
import ResponsibleFormModal from '../components/business/ResponsibleFormModal';
import { getEquipmentList } from '../api/equipmentApi';
import { getRepairsList } from '../api/repairsApi';
import { getResponsibles, createResponsible } from '../api/responsiblesApi';
import { getRooms, createRoom } from '../api/roomsApi';

// Компонент справочников и журнала ремонтов:
// отображает данные в зависимости от переданного prop type ('rooms' | 'responsibles' | 'repairs')
export default function DirectoriesPage({ type }) {
    // Состояния для списков аудиторий, ответственных лиц, техники и ремонтов
    const [rooms, setRooms] = useState([]);
    const [responsibles, setResponsibles] = useState([]);
    const [equipment, setEquipment] = useState([]);
    const [repairs, setRepairs] = useState([]);

    const [isRoomModalOpen, setIsRoomModalOpen] = useState(false);
    const [isResponsibleModalOpen, setIsResponsibleModalOpen] = useState(false);

    // Загружаем данные из соответствующих модулей API при монтировании компонента
    useEffect(() => {
        const loadData = async () => {
            const [roomsRes, respRes, equipRes, repairsRes] = await Promise.all([
                getRooms(),
                getResponsibles(),
                getEquipmentList(),
                getRepairsList(),
            ]);

            setRooms(roomsRes);
            setResponsibles(respRes);
            setEquipment(equipRes);
            setRepairs(repairsRes);
        };

        loadData();
    }, []);

    // Подсчитываем количество единиц техники в конкретной аудитории по её номеру
    const getRoomEquipmentCount = (roomNumber) => {
        return equipment.filter((item) => item.room === roomNumber).length;
    };

    // Формируем читаемое название оборудования по equipment_id для журнала ремонтов
    const getEquipmentLabel = (equipmentId) => {
        const found = equipment.find((item) => Number(item.id) === Number(equipmentId));
        if (!found) return `Оборудование #${equipmentId}`;
        return `${found.name} (${found.inventory_number})`;
    };

    // Приём данных из RoomFormModal, вызов createRoom и добавление аудитории в конец списка
    const handleAddRoom = async (formValues) => {
        try {
            const savedRoom = await createRoom(formValues, rooms);
            setRooms((prev) => [...prev, savedRoom]);
            setIsRoomModalOpen(false);
        } catch (error) {
            console.error('Ошибка при добавлении аудитории:', error);
            alert('Не удалось добавить аудиторию. Пожалуйста, проверьте введённые данные.');
        }
    };

    // Приём данных из ResponsibleFormModal, вызов createResponsible и добавление в конец списка
    const handleAddResponsible = async (formValues) => {
        try {
            const savedResponsible = await createResponsible(formValues, responsibles);
            setResponsibles((prev) => [...prev, savedResponsible]);
            setIsResponsibleModalOpen(false);
        } catch (error) {
            console.error('Ошибка при добавлении ответственного:', error);
            alert('Не удалось добавить ответственного. Пожалуйста, проверьте введённые данные.');
        }
    };

    // Ветка 1: Справочник учебных аудиторий
    if (type === 'rooms') {
        return (
            <div>
                {/* Хлебные крошки */}
                <div className="breadcrumbs">
                    <span>Справочники</span>
                    <span className="crumb-sep"></span>
                    <span className="crumb-current">Аудитории</span>
                </div>

                {/* Заголовок раздела */}
                <div className="page-header">
                    <div>
                        <h1>Учебные аудитории</h1>
                        <p className="page-subtitle">Справочник помещений и корпусов университета</p>
                    </div>
                    <button
                        type="button"
                        className="btn btn-primary"
                        onClick={() => setIsRoomModalOpen(true)}
                    >
                        Добавить аудиторию
                    </button>
                </div>

                {/* Таблица аудиторий из rooms.json */}
                <div className="table-card">
                    <div className="table-scroll">
                        <table className="equipment-table">
                            <thead>
                                <tr>
                                    <th>Номер аудитории</th>
                                    <th>Корпус</th>
                                    <th>Этаж</th>
                                    <th>Единиц техники</th>
                                </tr>
                            </thead>
                            <tbody>
                                {rooms.map((room) => (
                                    <tr key={room.id}>
                                        <td><span className="room-badge">{room.number}</span></td>
                                        <td className="text-muted">{room.building}</td>
                                        <td className="text-muted">{room.floor}</td>
                                        <td className="text-muted">{getRoomEquipmentCount(room.number)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                <RoomFormModal
                    isOpen={isRoomModalOpen}
                    onClose={() => setIsRoomModalOpen(false)}
                    onSave={handleAddRoom}
                />
            </div>
        );
    }

    // Ветка 2: Справочник материально ответственных лиц
    if (type === 'responsibles') {
        return (
            <div>
                {/* Хлебные крошки */}
                <div className="breadcrumbs">
                    <span>Справочники</span>
                    <span className="crumb-sep"></span>
                    <span className="crumb-current">Ответственные лица</span>
                </div>

                {/* Заголовок раздела */}
                <div className="page-header">
                    <div>
                        <h1>Материально ответственные лица</h1>
                        <p className="page-subtitle">Сотрудники, закрепленные за оборудованием аудиторий</p>
                    </div>
                    <button
                        type="button"
                        className="btn btn-primary"
                        onClick={() => setIsResponsibleModalOpen(true)}
                    >
                        Добавить ответственного
                    </button>
                </div>

                {/* Таблица материально ответственных лиц из responsible_persons.json */}
                <div className="table-card">
                    <div className="table-scroll">
                        <table className="equipment-table">
                            <thead>
                                <tr>
                                    <th>ФИО</th>
                                    <th>Должность</th>
                                    <th>Телефон</th>
                                    <th>Email</th>
                                </tr>
                            </thead>
                            <tbody>
                                {responsibles.map((person) => (
                                    <tr key={person.id}>
                                        <td style={{ fontWeight: 600 }}>{person.full_name}</td>
                                        <td className="text-muted">{person.position}</td>
                                        <td className="text-muted">{person.phone}</td>
                                        <td className="text-muted">{person.email}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                <ResponsibleFormModal
                    isOpen={isResponsibleModalOpen}
                    onClose={() => setIsResponsibleModalOpen(false)}
                    onSave={handleAddResponsible}
                />
            </div>
        );
    }

    // Ветка 3: Журнал ремонтов (по умолчанию, когда type не 'rooms' и не 'responsibles')
    return (
        <div>
            {/* Хлебные крошки */}
            <div className="breadcrumbs">
                <span>Обслуживание</span>
                <span className="crumb-sep"></span>
                <span className="crumb-current">Ремонты</span>
            </div>

            {/* Заголовок раздела */}
            <div className="page-header">
                <div>
                    <h1>Журнал ремонтов</h1>
                    <p className="page-subtitle">Все заявки на обслуживание и ремонт техники</p>
                </div>
            </div>

            {/* Таблица заявок на ремонт из repairs.json */}
            <div className="table-card">
                <div className="table-scroll">
                    <table className="equipment-table">
                        <thead>
                            <tr>
                                <th>Дата создания</th>
                                <th>Оборудование</th>
                                <th>Описание неисправности</th>
                                <th>Стоимость</th>
                                <th>Статус</th>
                            </tr>
                        </thead>
                        <tbody>
                            {repairs.map((repair) => (
                                <tr key={repair.id}>
                                    <td className="text-muted">{repair.created_at}</td>
                                    <td style={{ fontWeight: 600 }}>{getEquipmentLabel(repair.equipment_id)}</td>
                                    <td className="text-muted">{repair.description}</td>
                                    <td className="text-muted">
                                        {repair.cost !== null && repair.cost !== undefined
                                            ? `${Number(repair.cost).toLocaleString('ru-RU')} руб.`
                                            : '—'}
                                    </td>
                                    <td>
                                        <span
                                            className={
                                                repair.status === 'Открыт'
                                                    ? 'status-pill status-orange'
                                                    : 'status-pill status-green'
                                            }
                                        >
                                            <span className="status-dot" />
                                            {repair.status}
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