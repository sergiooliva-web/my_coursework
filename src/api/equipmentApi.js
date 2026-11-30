// Импортируем локальные JSON-файлы с тестовыми данными из каталога src/data
import roomsData from '../data/rooms.json';
import responsiblePersonsData from '../data/responsible_persons.json';
import equipmentData from '../data/equipment.json';
import repairsData from '../data/repairs.json';

// Имитация асинхронного GET-запроса для получения списка аудиторий
export const getRooms = async () => {
  return roomsData;
};

// Имитация асинхронного GET-запроса для получения списка ответственных лиц
export const getResponsibles = async () => {
  return responsiblePersonsData;
};

// Имитация асинхронного GET-запроса для получения реестра техники
export const getEquipmentList = async () => {
  return equipmentData;
};

// Имитация асинхронного GET-запроса для получения списка заявок на ремонт
export const getRepairs = async () => {
  return repairsData;
};

// Имитация POST-запроса на добавление новой единицы техники в реестр
export const createEquipment = async (newItem) => {
  // Возвращаем объект с временным уникальным id (в реальном API его сгенерирует БД)
  return {
    ...newItem,
    id: Date.now(),
  };
};