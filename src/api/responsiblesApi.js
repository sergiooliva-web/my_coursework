import responsiblePersonsData from '../data/responsible_persons.json';

const getNextId = (items) => {
    const maxId = items.reduce((max, item) => Math.max(max, Number(item.id) || 0), 0);
    return maxId + 1;
};

// GET: получить всех ответственных лиц
export const getResponsibles = async () => {
    return [...responsiblePersonsData];
};

// GET: получить ответственного по id
export const getResponsibleById = async (id, currentList = responsiblePersonsData) => {
    return currentList.find((item) => String(item.id) === String(id)) || null;
};

// POST: добавить нового ответственного
export const createResponsible = async (newPerson, currentList = responsiblePersonsData) => {
    const created = {
        id: newPerson.id ?? getNextId(currentList),
        full_name: String(newPerson.full_name).trim(),
        position: String(newPerson.position).trim(),
        phone: String(newPerson.phone).trim(),
        email: String(newPerson.email).trim(),
    };

    console.log('[responsiblesApi.createResponsible] Создан ответственный:', created);
    return created;
};

// PUT / PATCH: обновить данные ответственного
export const updateResponsible = async (id, updatedFields) => {
    return {
        id,
        ...updatedFields,
    };
};

// DELETE: удалить ответственного по id
export const deleteResponsible = async (id, currentList = responsiblePersonsData) => {
    return currentList.filter((item) => String(item.id) !== String(id));
};