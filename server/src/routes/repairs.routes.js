import { Router } from 'express';
import { pool } from '../db/pool.js';
import { parseId } from '../utils/parseId.js';
import { ApiError } from '../utils/ApiError.js';
import { authorize } from '../middleware/auth.middleware.js';

const router = Router();

const SELECT_REPAIRS_BASE = `
  SELECT
    rp.id,
    rp.equipment_id,
    e.inventory_number,
    e.name AS equipment_name,
    rp.reason,
    rp.status,
    rp.cost,
    rp.created_at,
    rp.completed_at
  FROM repairs rp
  LEFT JOIN equipment e ON e.id = rp.equipment_id
`;

// GET /api/v1/repairs — список ремонтов с фильтрацией, сортировкой и пагинацией
router.get('/', async (req, res, next) => {
  try {
    const { page = '1', limit = '50', status, equipment_id, sortBy = 'id', order = 'asc' } = req.query;
    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 50));
    const offset = (pageNum - 1) * limitNum;

    const conditions = [];
    const params = [];

    if (status) {
      params.push(status);
      conditions.push(`rp.status = $${params.length}`);
    }
    if (equipment_id) {
      params.push(Number(equipment_id));
      conditions.push(`rp.equipment_id = $${params.length}`);
    }

    const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const allowedSort = { id: 'rp.id', created_at: 'rp.created_at', cost: 'rp.cost', status: 'rp.status' };
    const sortColumn = allowedSort[sortBy] || 'rp.id';
    const sortOrder = String(order).toLowerCase() === 'desc' ? 'DESC' : 'ASC';

    const countRes = await pool.query(`SELECT COUNT(*)::int AS total FROM repairs rp ${whereClause}`, params);
    const total = countRes.rows[0].total;

    const dataParams = [...params, limitNum, offset];
    const result = await pool.query(
      `${SELECT_REPAIRS_BASE} ${whereClause} ORDER BY ${sortColumn} ${sortOrder} LIMIT $${dataParams.length - 1} OFFSET $${dataParams.length}`,
      dataParams
    );

    res.setHeader('X-Total-Count', total);
    res.json({
      items: result.rows,
      pagination: { page: pageNum, limit: limitNum, total, totalPages: Math.ceil(total / limitNum) },
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/v1/repairs/:id
router.get('/:id', async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (!id) return next(ApiError.unprocessable('Некорректный идентификатор ремонта'));

    const result = await pool.query(`${SELECT_REPAIRS_BASE} WHERE rp.id = $1`, [id]);
    if (result.rows.length === 0) return next(ApiError.notFound('Запись о ремонте не найдена'));

    res.json(result.rows[0]);
  } catch (err) {
    next(err);
  }
});

// POST /api/v1/repairs (201 + Location)
router.post('/', authorize('ADMIN', 'OPERATOR'), async (req, res, next) => {
  try {
    const equipmentId = Number(req.body.equipment_id);
    const reason = String(req.body.reason || '').trim();
    const status = String(req.body.status || 'В ремонте').trim();
    const cost = Number(req.body.cost ?? 0);
    const completedAt = req.body.completed_at || null;

    if (!Number.isInteger(equipmentId) || equipmentId <= 0 || !reason || Number.isNaN(cost) || cost < 0) {
      return next(ApiError.unprocessable('Укажите корректную единицу техники, причину ремонта и стоимость'));
    }

    const inserted = await pool.query(
      `INSERT INTO repairs (equipment_id, reason, status, cost, completed_at)
       VALUES ($1, $2, $3, $4, $5) RETURNING id`,
      [equipmentId, reason, status, cost, completedAt]
    );

    const newId = inserted.rows[0].id;
    const created = await pool.query(`${SELECT_REPAIRS_BASE} WHERE rp.id = $1`, [newId]);

    res.status(201).setHeader('Location', `/api/v1/repairs/${newId}`).json(created.rows[0]);
  } catch (err) {
    next(err);
  }
});

// PUT /api/v1/repairs/:id
router.put('/:id', authorize('ADMIN'), async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (!id) return next(ApiError.unprocessable('Некорректный идентификатор ремонта'));

    const equipmentId = Number(req.body.equipment_id);
    const reason = String(req.body.reason || '').trim();
    const status = String(req.body.status || 'В ремонте').trim();
    const cost = Number(req.body.cost ?? 0);
    const completedAt = req.body.completed_at || null;

    if (!Number.isInteger(equipmentId) || equipmentId <= 0 || !reason || Number.isNaN(cost) || cost < 0) {
      return next(ApiError.unprocessable('Укажите корректную единицу техники, причину ремонта и стоимость'));
    }

    const updated = await pool.query(
      `UPDATE repairs SET equipment_id = $1, reason = $2, status = $3, cost = $4, completed_at = $5
       WHERE id = $6 RETURNING id`,
      [equipmentId, reason, status, cost, completedAt, id]
    );

    if (updated.rows.length === 0) return next(ApiError.notFound('Запись о ремонте не найдена'));

    const item = await pool.query(`${SELECT_REPAIRS_BASE} WHERE rp.id = $1`, [id]);
    res.json(item.rows[0]);
  } catch (err) {
    next(err);
  }
});

// DELETE /api/v1/repairs/:id (204 No Content)
router.delete('/:id', authorize('ADMIN'), async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (!id) return next(ApiError.unprocessable('Некорректный идентификатор ремонта'));

    const result = await pool.query('DELETE FROM repairs WHERE id = $1 RETURNING id', [id]);
    if (result.rows.length === 0) return next(ApiError.notFound('Запись о ремонте не найдена'));

    res.status(204).send();
  } catch (err) {
    next(err);
  }
});

export default router;