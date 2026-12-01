import repairsData from '../data/repairs.json';

const getNextId = (items = []) => {
  const maxId = items.reduce((max, item) => Math.max(max, Number(item.id) || 0), 0);
  return maxId + 1;
};

// GET: получить список заявок на ремонт
export const getRepairsList = async () => {
  return [...repairsData];
};

// GET: получить заявку на ремонт по id
export const getRepairById = async (id, currentList = repairsData) => {
  return currentList.find((item) => String(item.id) === String(id)) || null;
};

// POST: добавить новую запись о ремонте
export const createRepair = async (newRepair, currentList = repairsData) => {
  return {
    ...newRepair,
    id: newRepair.id ?? getNextId(currentList),
    cost: newRepair.cost !== undefined ? Number(newRepair.cost) : 0,
  };
};

// PUT / PATCH: обновить запись о ремонте
export const updateRepair = async (id, updatedFields) => {
  return {
    id,
    ...updatedFields,
    ...(updatedFields.cost !== undefined ? { cost: Number(updatedFields.cost) } : {}),
  };
};

// DELETE: удалить запись о ремонте по id
export const deleteRepair = async (id, currentList = repairsData) => {
  return currentList.filter((item) => String(item.id) !== String(id));
};