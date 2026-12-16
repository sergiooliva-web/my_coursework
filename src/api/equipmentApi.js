import { getAuthHeaders } from './authHeaders';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000';
const ENDPOINT = `${API_URL}/api/v1/equipment`;

// Нормализация полей (приводим cost к числу, сохраняем совместимость room / room_id)
const normalizeEquipmentFromApi = (item) => {
  if (!item) return null;
  return {
    ...item,
    cost: item.cost !== undefined && item.cost !== null ? Number(item.cost) : 0,
    room_id: item.room_id ?? null,
    room: item.room ?? item.room_number ?? item.room_id,
  };
};

// GET: получить реестр техники
export const getEquipmentList = async () => {
  let response;
  try {
    response = await fetch(ENDPOINT, {
      method: 'GET',
      headers: getAuthHeaders(),
    });
  } catch (error) {
    console.error('Сетевая ошибка при загрузке реестра техники:', error);
    throw new Error('Не удалось подключиться к серверу');
  }

  const data = await response.json().catch(() => ([]));

  if (!response.ok) {
    throw new Error(data.detail || data.message || 'Не удалось загрузить реестр техники');
  }

  const items = Array.isArray(data) ? data : (data.items ?? []);
  return items.map(normalizeEquipmentFromApi);
};

// GET: получить единицу техники по id
export const getEquipmentById = async (id) => {
  let response;
  try {
    response = await fetch(`${ENDPOINT}/${id}`, {
      method: 'GET',
      headers: getAuthHeaders(),
    });
  } catch (error) {
    console.error('Сетевая ошибка при получении данных о технике:', error);
    throw new Error('Не удалось подключиться к серверу');
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    if (response.status === 404) return null;
    throw new Error(data.message || 'Не удалось получить данные о технике');
  }

  return normalizeEquipmentFromApi(data);
};

// POST: добавить новую единицу техники (только ADMIN, Ф-07)
export const createEquipment = async (newItem) => {
  const payload = {
    inventory_number: String(newItem.inventory_number).trim(),
    name: String(newItem.name).trim(),
    category: String(newItem.category).trim(),
    room_id: newItem.room_id !== undefined && newItem.room_id !== null
      ? Number(newItem.room_id)
      : (newItem.room ? Number(newItem.room) : null),
    purchase_date: newItem.purchase_date || null,
    cost: Number(newItem.cost),
    status: newItem.status || 'Исправна',
    ...(newItem.responsible_person_id !== undefined
      ? { responsible_person_id: newItem.responsible_person_id ? Number(newItem.responsible_person_id) : null }
      : {}),
  };

  let response;
  try {
    response = await fetch(ENDPOINT, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(payload),
    });
  } catch (error) {
    console.error('Сетевая ошибка при добавлении техники:', error);
    throw new Error('Не удалось подключиться к серверу');
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || 'Ошибка при добавлении единицы техники');
  }

  return normalizeEquipmentFromApi(data);
};

// PUT: полностью обновить единицу техники (только ADMIN, Ф-07)
export const updateEquipment = async (id, updatedFields) => {
  const payload = {
    ...updatedFields,
    ...(updatedFields.cost !== undefined ? { cost: Number(updatedFields.cost) } : {}),
    ...(updatedFields.room_id !== undefined && updatedFields.room_id !== null
      ? { room_id: Number(updatedFields.room_id) }
      : {}),
  };

  let response;
  try {
    response = await fetch(`${ENDPOINT}/${id}`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify(payload),
    });
  } catch (error) {
    console.error('Сетевая ошибка при обновлении техники:', error);
    throw new Error('Не удалось подключиться к серверу');
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || 'Ошибка при обновлении единицы техники');
  }

  return normalizeEquipmentFromApi(data);
};

// PATCH: обновить только статус при инвентаризации (ADMIN и OPERATOR, Ф-08)
export const updateEquipmentStatus = async (id, status) => {
  let response;
  try {
    response = await fetch(`${ENDPOINT}/${id}/status`, {
      method: 'PATCH',
      headers: getAuthHeaders(),
      body: JSON.stringify({ status }),
    });
  } catch (error) {
    console.error('Сетевая ошибка при смене статуса техники:', error);
    throw new Error('Не удалось подключиться к серверу');
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || 'Ошибка при обновлении статуса техники');
  }

  return normalizeEquipmentFromApi(data);
};

// DELETE: удалить единицу техники по id (только ADMIN, Ф-09)
export const deleteEquipment = async (id) => {
  let response;
  try {
    response = await fetch(`${ENDPOINT}/${id}`, {
      method: 'DELETE',
      headers: getAuthHeaders(),
    });
  } catch (error) {
    console.error('Сетевая ошибка при удалении техники:', error);
    throw new Error('Не удалось подключиться к серверу');
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || 'Ошибка при удалении единицы техники');
  }

  return data;
};
