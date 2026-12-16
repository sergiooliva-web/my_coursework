import { getAuthHeaders } from './authHeaders';
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000';
const ENDPOINT = `${API_URL}/api/v1/responsibles`;

// GET: получить всех ответственных лиц
export const getResponsibles = async () => {
    const response = await fetch(ENDPOINT, {
        method: 'GET',
        headers: getAuthHeaders(),
    });

    const data = await response.json().catch(() => ([]));

    if (!response.ok) {
        throw new Error(data.message || 'Не удалось загрузить список ответственных лиц');
    }

    return Array.isArray(data) ? data : (data.items ?? []);
};

// GET: получить ответственного по id
export const getResponsibleById = async (id) => {
    const response = await fetch(`${ENDPOINT}/${id}`, {
        method: 'GET',
        headers: getAuthHeaders(),
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
        if (response.status === 404) return null;
        throw new Error(data.message || 'Не удалось получить данные ответственного');
    }

    return data;
};

// POST: добавить нового ответственного
export const createResponsible = async (newPerson) => {
    const payload = {
        full_name: String(newPerson.full_name || '').trim(),
        position: String(newPerson.position || '').trim(),
        phone: String(newPerson.phone || '').trim(),
        email: String(newPerson.email || '').trim(),
    };

    let response;
    try {
        response = await fetch(ENDPOINT, {
            method: 'POST',
            headers: getAuthHeaders(),
            body: JSON.stringify(payload),
        });
    } catch (error) {
        console.error('Сетевая ошибка при создании ответственного:', error);
        throw new Error('Не удалось подключиться к серверу');
    }

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
        throw new Error(data.message || 'Ошибка при создании ответственного лица');
    }

    console.log('[responsiblesApi.createResponsible] Создан ответственный в БД:', data);
    return data;
};

// PUT: обновить данные ответственного
export const updateResponsible = async (id, updatedFields) => {
    const payload = {
        full_name: String(updatedFields.full_name || '').trim(),
        position: String(updatedFields.position || '').trim(),
        phone: String(updatedFields.phone || '').trim(),
        email: String(updatedFields.email || '').trim(),
    };

    let response;
    try {
        response = await fetch(`${ENDPOINT}/${id}`, {
            method: 'PUT',
            headers: getAuthHeaders(),
            body: JSON.stringify(payload),
        });
    } catch (error) {
        console.error('Сетевая ошибка при обновлении данных ответственного:', error);
        throw new Error('Не удалось подключиться к серверу');
    }

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
        throw new Error(data.message || 'Ошибка при обновлении данных ответственного');
    }

    return data;
};

// DELETE: удалить ответственного по id
export const deleteResponsible = async (id) => {
    let response;
    try {
        response = await fetch(`${ENDPOINT}/${id}`, {
            method: 'DELETE',
            headers: getAuthHeaders(),
        });
    } catch (error) {
        console.error('Сетевая ошибка при удалении ответственного:', error);
        throw new Error('Не удалось подключиться к серверу');
    }

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
        throw new Error(data.message || 'Ошибка при удалении ответственного лица');
    }

    return data;
};
