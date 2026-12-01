import roomsData from '../data/rooms.json';

const getNextId = (items = []) => {
    const maxId = items.reduce((max, item) => Math.max(max, Number(item.id) || 0), 0);
    return maxId + 1;
};

// GET: получить список аудиторий
export const getRooms = async () => {
    return [...roomsData];
};

// POST: создать новую аудиторию (возвращаем объект с id для добавления в конец массива)
export const createRoom = async (newRoom, currentList = roomsData) => {
    const created = {
        id: newRoom.id ?? getNextId(currentList),
        number: String(newRoom.number).trim(),
        building: String(newRoom.building).trim(),
        floor: Number(newRoom.floor),
    };

    console.log('[roomsApi.createRoom] Создана аудитория:', created);
    return created;
};