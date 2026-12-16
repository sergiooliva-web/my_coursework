import { getAuthHeaders } from './authHeaders';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000';
const ENDPOINT = `${API_URL}/api/v1/rooms`;

// GET: получить список аудиторий из БД
export const getRooms = async () => {
    let response;
    try {
        response = await fetch(ENDPOINT, {
            method: 'GET',
            headers: getAuthHeaders(),
        });
    } catch (error) {
        console.error('Сетевая ошибка при загрузке списка аудиторий:', error);
        throw new Error('Не удалось подключиться к серверу');
    }

    const data = await response.json().catch(() => ([]));

    if (!response.ok) {
        throw new Error(data.message || 'Не удалось загрузить список аудиторий');
    }

    return Array.isArray(data) ? data : (data.items ?? []);
};

// GET: получить аудиторию по id
export const getRoomById = async (id) => {
    let response;
    try {
        response = await fetch(`${ENDPOINT}/${id}`, {
            method: 'GET',
            headers: getAuthHeaders(),
        });
    } catch (error) {
        console.error('Сетевая ошибка при получении аудитории:', error);
        throw new Error('Не удалось подключиться к серверу');
    }

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
        if (response.status === 404) return null;
        throw new Error(data.message || 'Не удалось получить данные аудитории');
    }

    return data;
};

// POST: создать новую аудиторию в БД
export const createRoom = async (newRoom) => {
    const payload = {
        number: String(newRoom.number).trim(),
        building: String(newRoom.building).trim(),
        floor: Number(newRoom.floor),
    };

    let response;
    try {
        response = await fetch(ENDPOINT, {
            method: 'POST',
            headers: getAuthHeaders(),
            body: JSON.stringify(payload),
        });
    } catch (error) {
        console.error('Сетевая ошибка при создании аудитории:', error);
        throw new Error('Не удалось подключиться к серверу');
    }

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
        throw new Error(data.message || 'Ошибка при создании аудитории');
    }

    console.log('[roomsApi.createRoom] Создана аудитория в БД:', data);
    return data;
};
