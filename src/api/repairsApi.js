import { getAuthHeaders } from './authHeaders';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:4000';
const ENDPOINT = `${API_URL}/api/v1/repairs`;

// Нормализация полей на случай, если фронт использует description, а БД — reason
const normalizeRepairFromApi = (item) => {
  if (!item) return null;
  return {
    ...item,
    reason: item.reason ?? item.description ?? '',
    description: item.description ?? item.reason ?? '',
  };
};

// GET: получить список заявок на ремонт
export const getRepairsList = async () => {
  let response;
  try {
    response = await fetch(ENDPOINT, {
      method: 'GET',
      headers: getAuthHeaders(),
    });
  } catch (error) {
    console.error('Сетевая ошибка при загрузке списка ремонтов:', error);
    throw new Error('Не удалось подключиться к серверу');
  }

  const data = await response.json().catch(() => ([]));

  if (!response.ok) {
    throw new Error(data.message || 'Не удалось загрузить список заявок на ремонт');
  }

  const items = Array.isArray(data)? data: (data.items ?? []);
  return items.map(normalizeRepairFromApi);
};

// GET: получить заявку на ремонт по id
export const getRepairById = async (id) => {
  let response;
  try {
    response = await fetch(`${ENDPOINT}/${id}`, {
      method: 'GET',
      headers: getAuthHeaders(),
    });
  } catch (error) {
    console.error('Сетевая ошибка при получении заявки на ремонт:', error);
    throw new Error('Не удалось подключиться к серверу');
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    if (response.status === 404) return null;
    throw new Error(data.message || 'Не удалось получить данные заявки на ремонт');
  }

  return normalizeRepairFromApi(data);
};

// POST: добавить новую запись о ремонте
export const createRepair = async (newRepair) => {
  const payload = {
    equipment_id: Number(newRepair.equipment_id),
    reason: String(newRepair.reason ?? newRepair.description ?? '').trim(),
    status: newRepair.status || 'Открыт',
    cost: newRepair.cost !== undefined && newRepair.cost !== null && newRepair.cost !== ''
      ? Number(newRepair.cost)
      : null,
    created_at: newRepair.created_at || new Date().toISOString().split('T')[0],
    completed_at: newRepair.completed_at || null,
  };

  let response;
  try {
    response = await fetch(ENDPOINT, {
      method: 'POST',
      headers: getAuthHeaders(),
      body: JSON.stringify(payload),
    });
  } catch (error) {
    console.error('Сетевая ошибка при создании заявки на ремонт:', error);
    throw new Error('Не удалось подключиться к серверу');
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || 'Ошибка при создании заявки на ремонт');
  }

  return normalizeRepairFromApi(data);
};

// PUT: обновить запись о ремонте
export const updateRepair = async (id, updatedFields) => {
  const payload = {
    ...updatedFields,
    ...(updatedFields.description !== undefined && updatedFields.reason === undefined
      ? { reason: updatedFields.description }
      : {}),
    ...(updatedFields.cost !== undefined && updatedFields.cost !== ''
      ? { cost: updatedFields.cost === null ? null : Number(updatedFields.cost) }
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
    console.error('Сетевая ошибка при обновлении заявки на ремонт:', error);
    throw new Error('Не удалось подключиться к серверу');
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || 'Ошибка при обновлении заявки на ремонт');
  }

  return normalizeRepairFromApi(data);
};

// DELETE: удалить запись о ремонте по id
export const deleteRepair = async (id) => {
  let response;
  try {
    response = await fetch(`${ENDPOINT}/${id}`, {
      method: 'DELETE',
      headers: getAuthHeaders(),
    });
  } catch (error) {
    console.error('Сетевая ошибка при удалении заявки на ремонт:', error);
    throw new Error('Не удалось подключиться к серверу');
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || 'Ошибка при удалении заявки на ремонт');
  }

  return data;
};
