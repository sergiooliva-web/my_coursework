import { Router } from 'express';
import { pool } from '../db/pool.js';
import { parseId } from '../utils/parseId.js';
import { ApiError } from '../utils/ApiError.js';
import { authorize } from '../middleware/auth.middleware.js';

const router = Router();

const SELECT_EQUIPMENT_BASE = `
  SELECT
    e.id,
    e.inventory_number,
    e.name,
    e.category,
    e.room_id,
    r.number AS room,
    r.building,
    e.responsible_person_id,
    p.full_name AS responsible,
    e.status,
    e.cost,
    e.purchase_date
  FROM equipment e
  LEFT JOIN rooms r ON r.id = e.room_id
  LEFT JOIN responsible_persons p ON p.id = e.responsible_person_id
`;
// Разрешенные поля для сортировки и их соответствие в SQL-запросе
const ALLOWED_SORT_FIELDS = {
  id: 'e.id',
  inventory_number: 'e.inventory_number',
  name: 'e.name',
  category: 'e.category',
  status: 'e.status',
  cost: 'e.cost',
  purchase_date: 'e.purchase_date',
};

// GET /api/v1/equipment — список техники с фильтрацией, сортировкой и пагинацией
router.get('/', async (req, res, next) => {
  try {
    const {
      page = '1',
      limit = '50',
      status,
      category,
      room_id,
      search,
      sortBy = 'id',
      order = 'asc',
    } = req.query;

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 50));
    const offset = (pageNum - 1) * limitNum;

    const conditions = [];
    const params = [];
    // Добавление условий фильтрации в зависимости от переданных параметров по статусу техники
    if (status) {
      params.push(status);
      conditions.push(`e.status = $${params.length}`);
    }
    // Добавление условий фильтрации в зависимости от переданных параметров по категории техники
    if (category) {
      params.push(category);
      conditions.push(`e.category = $${params.length}`);
    }
    // Добавление условий фильтрации в зависимости от переданных параметров по идентификатору комнаты
    if (room_id) {
      params.push(Number(room_id));
      conditions.push(`e.room_id = $${params.length}`);
    }
    // Добавление условий фильтрации в зависимости от переданных параметров по поисковому запросу
    if (search) {
      params.push(`%${search.trim()}%`);
      conditions.push(`(e.name ILIKE $${params.length} OR e.inventory_number ILIKE $${params.length})`);
    }

    const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const sortColumn = ALLOWED_SORT_FIELDS[sortBy] || 'e.id';
    const sortOrder = String(order).toLowerCase() === 'desc' ? 'DESC' : 'ASC';

    const countResult = await pool.query(
      `SELECT COUNT(*)::int AS total FROM equipment e ${whereClause}`,
      params
    );
    const total = countResult.rows[0].total;

    const dataParams = [...params, limitNum, offset];
    const result = await pool.query(
      `${SELECT_EQUIPMENT_BASE}
       ${whereClause}
       ORDER BY ${sortColumn} ${sortOrder}
       LIMIT $${dataParams.length - 1} OFFSET $${dataParams.length}`,
      dataParams
    );

    res.setHeader('X-Total-Count', total);
    // Возврат списка техники с пагинацией и общей информацией о количестве записей
    res.json({
      items: result.rows,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        totalPages: Math.ceil(total / limitNum),
      },
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/v1/equipment/:id — карточка единицы техники
router.get('/:id', async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    // Проверка корректности идентификатора техники
    if (!id) {
      return next(ApiError.unprocessable('Некорректный идентификатор техники'));
    }
    // Получение информации о единице техники по идентификатору
    const result = await pool.query(`${SELECT_EQUIPMENT_BASE} WHERE e.id = $1`, [id]);
    if (result.rows.length === 0) {
      return next(ApiError.notFound('Единица техники не найдена'));
    }
    // Возврат информации о единице техники в ответе
    res.json(result.rows[0]);
  } catch (err) {
    next(err);
  }
});

// POST /api/v1/equipment — добавить единицу техники (201 + Location)
router.post('/', authorize('ADMIN'), async (req, res, next) => {
  // Проверка роли пользователя, если она не является "ADMIN", возвращается ошибка 403 Forbidden
  try {
    const inventoryNumber = String(req.body.inventory_number || '').trim();
    const name = String(req.body.name || '').trim();
    const category = String(req.body.category || '').trim();
    const roomId = req.body.room_id ? Number(req.body.room_id) : null;
    const responsiblePersonId = req.body.responsible_person_id
      ? Number(req.body.responsible_person_id)
      : null;
    const status = String(req.body.status || 'Исправна').trim();
    const cost = Number(req.body.cost ?? 0);
    const purchaseDate = req.body.purchase_date || null;
    // Проверка корректности переданных данных для создания новой единицы техники
    if (!inventoryNumber || !name || !category || Number.isNaN(cost) || cost < 0) {
      return next(
        ApiError.unprocessable('Укажите корректные инвентарный номер, наименование, категорию и стоимость')
      );
    }
    // Вставка новой единицы техники в базу данных и возврат созданной записи с идентификатором
    const inserted = await pool.query(
      `INSERT INTO equipment (
         inventory_number, name, category, room_id,
         responsible_person_id, status, cost, purchase_date
       )
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING id`,
      [inventoryNumber, name, category, roomId, responsiblePersonId, status, cost, purchaseDate]
    );
    // Получение идентификатора созданной единицы техники и возврат полной информации о ней
    const newId = inserted.rows[0].id;
    const created = await pool.query(`${SELECT_EQUIPMENT_BASE} WHERE e.id = $1`, [newId]);

    res
      .status(201)
      .setHeader('Location', `/api/v1/equipment/${newId}`)
      .json(created.rows[0]);
  } catch (err) {
    next(err);
  }
});

// PUT /api/v1/equipment/:id — полное обновление единицы техники
router.put('/:id', authorize('ADMIN'), async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (!id) {
      return next(ApiError.unprocessable('Некорректный идентификатор техники'));
    }
    // Проверка корректности переданных данных для обновления единицы техники
    const inventoryNumber = String(req.body.inventory_number || '').trim();
    const name = String(req.body.name || '').trim();
    const category = String(req.body.category || '').trim();
    const roomId = req.body.room_id ? Number(req.body.room_id) : null;
    const responsiblePersonId = req.body.responsible_person_id
      ? Number(req.body.responsible_person_id)
      : null;
    const status = String(req.body.status || 'Исправна').trim();
    const cost = Number(req.body.cost ?? 0);
    const purchaseDate = req.body.purchase_date || null;
    // Проверка корректности переданных данных для обновления единицы техники
    if (!inventoryNumber || !name || !category || Number.isNaN(cost) || cost < 0) {
      return next(
        ApiError.unprocessable('Укажите корректные инвентарный номер, наименование, категорию и стоимость')
      );
    }
    // Обновление информации о единице техники в базе данных и возврат обновленной записи
    const updated = await pool.query(
      `UPDATE equipment
       SET inventory_number = $1, name = $2, category = $3, room_id = $4,
           responsible_person_id = $5, status = $6, cost = $7, purchase_date = $8
       WHERE id = $9
       RETURNING id`,
      [inventoryNumber, name, category, roomId, responsiblePersonId, status, cost, purchaseDate, id]
    );

    if (updated.rows.length === 0) {
      return next(ApiError.notFound('Единица техники не найдена'));
    }

    const item = await pool.query(`${SELECT_EQUIPMENT_BASE} WHERE e.id = $1`, [id]);
    res.json(item.rows[0]);
  } catch (err) {
    next(err);
  }
});

// PATCH /api/v1/equipment/:id/status — обновление статуса при инвентаризации
router.patch('/:id/status', authorize('ADMIN', 'OPERATOR'), async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    const status = String(req.body.status || '').trim();
    if (!id || !status) {
      return next(ApiError.unprocessable('Укажите корректный ID и новый статус'));
    }

    if (req.user.role === 'OPERATOR' && status === 'Списана') {
      return next(ApiError.forbidden('Списание техники доступно только Администратору'));
    }

    const result = await pool.query(
      'UPDATE equipment SET status = $1 WHERE id = $2 RETURNING id',
      [status, id]
    );
    if (result.rows.length === 0) {
      return next(ApiError.notFound('Единица техники не найдена'));
    }

    const item = await pool.query(`${SELECT_EQUIPMENT_BASE} WHERE e.id = $1`, [id]);
    res.json(item.rows[0]);
  } catch (err) {
    next(err);
  }
});

// DELETE /api/v1/equipment/:id — удалить единицу техники (204 No Content)
router.delete('/:id', authorize('ADMIN'), async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (!id) {
      return next(ApiError.unprocessable('Некорректный идентификатор техники'));
    }

    const result = await pool.query('DELETE FROM equipment WHERE id = $1 RETURNING id', [id]);
    if (result.rows.length === 0) {
      return next(ApiError.notFound('Единица техники не найдена'));
    }

    res.status(204).send();
  } catch (err) {
    next(err);
  }
});

// ===== Вложенный ресурс: /api/v1/equipment/:id/repairs =====

// GET /api/v1/equipment/:id/repairs — история ремонтов конкретной техники
router.get('/:id/repairs', async (req, res, next) => {
  try {
    const equipmentId = parseId(req.params.id);
    if (!equipmentId) {
      return next(ApiError.unprocessable('Некорректный идентификатор техники'));
    }

    const eqCheck = await pool.query('SELECT id FROM equipment WHERE id = $1', [equipmentId]);
    if (eqCheck.rows.length === 0) {
      return next(ApiError.notFound('Единица техники не найдена'));
    }

    const result = await pool.query(
      `SELECT id, equipment_id, reason, status, cost, created_at, completed_at
       FROM repairs
       WHERE equipment_id = $1
       ORDER BY created_at DESC, id DESC`,
      [equipmentId]
    );
    res.json(result.rows);
  } catch (err) {
    next(err);
  }
});
// POST /api/v1/equipment/:id/repairs — добавить запись о ремонте техники
router.post('/:id/repairs', authorize('ADMIN', 'OPERATOR'), async (req, res, next) => {
  try {
    const equipmentId = parseId(req.params.id);
    if (!equipmentId) {
      return next(ApiError.unprocessable('Некорректный идентификатор техники'));
    }

    const reason = String(req.body.reason || '').trim();
    const status = String(req.body.status || 'В ремонте').trim();
    const cost = Number(req.body.cost ?? 0);
    const completedAt = req.body.completed_at || null;

    if (!reason || Number.isNaN(cost) || cost < 0) {
      return next(ApiError.unprocessable('Укажите корректную причину ремонта и стоимость'));
    }

    const eqCheck = await pool.query('SELECT id FROM equipment WHERE id = $1', [equipmentId]);
    if (eqCheck.rows.length === 0) {
      return next(ApiError.notFound('Единица техники не найдена'));
    }

    const inserted = await pool.query(
      `INSERT INTO repairs (equipment_id, reason, status, cost, completed_at)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, equipment_id, reason, status, cost, created_at, completed_at`,
      [equipmentId, reason, status, cost, completedAt]
    );
    const newRepair = inserted.rows[0];

    res
      .status(201)
      .setHeader('Location', `/api/v1/equipment/${equipmentId}/repairs/${newRepair.id}`)
      .json(newRepair);
  } catch (err) {
    next(err);
  }
});
export default router;