import equipmentData from '../data/equipment.json';

const getNextId = (items) => {
  const maxId = items.reduce((max, item) => Math.max(max, Number(item.id) || 0), 0);
  return maxId + 1;
};

// GET: получить реестр техники
export const getEquipmentList = async () => {
  return [...equipmentData];
};

// GET: получить единицу техники по id
export const getEquipmentById = async (id, currentList = equipmentData) => {
  return currentList.find((item) => String(item.id) === String(id)) || null;
};

// POST: добавить новую единицу техники
export const createEquipment = async (newItem, currentList = equipmentData) => {
  const createdItem = {
    ...newItem,
    id: newItem.id ?? getNextId(currentList),
    cost: Number(newItem.cost),
  };

  console.log('[equipmentApi.createEquipment] Входные данные:', newItem);
  console.log('[equipmentApi.createEquipment] Создана единица техники:', createdItem);
  return createdItem;
};

// PUT / PATCH: обновить единицу техники
export const updateEquipment = async (id, updatedFields) => {
  const updatedItem = {
    id,
    ...updatedFields,
    ...(updatedFields.cost !== undefined ? { cost: Number(updatedFields.cost) } : {}),
  };

  console.log('[equipmentApi.updateEquipment] Обновлена единица техники:', updatedItem);
  return updatedItem;
};

// DELETE: удалить единицу техники по id
export const deleteEquipment = async (id, currentList = equipmentData) => {
  return currentList.filter((item) => String(item.id) !== String(id));
};