import { Router } from 'express';
import { pool } from '../db/pool.js';
import { parseId } from '../utils/parseId.js';
import { ApiError } from '../utils/ApiError.js';
import { authorize } from '../middleware/auth.middleware.js';

const router = Router();

// GET /api/v1/rooms — список аудиторий (с фильтрацией, сортировкой и пагинацией)
router.get('/', async (req, res, next) => {
  try {
    const {
      page = '1',
      limit = '50',
      building,
      floor,
      search,
      sortBy = 'id',
      order = 'asc',
    } = req.query;

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 50));
    const offset = (pageNum - 1) * limitNum;

    const conditions = [];
    const params = [];

    if (building) {
      params.push(building.trim());
      conditions.push(`building = $${params.length}`);
    }
    if (floor !== undefined && floor !== '') {
      const floorNum = Number(floor);
      if (!Number.isNaN(floorNum)) {
        params.push(floorNum);
        conditions.push(`floor = $${params.length}`);
      }
    }
    if (search) {
      params.push(`%${search.trim()}%`);
      conditions.push(`(number ILIKE $${params.length} OR building ILIKE $${params.length})`);
    }

    const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const allowedSort = { id: 'id', number: 'number', building: 'building', floor: 'floor' };
    const sortColumn = allowedSort[sortBy] || 'id';
    const sortOrder = String(order).toLowerCase() === 'desc' ? 'DESC' : 'ASC';

    const countResult = await pool.query(
      `SELECT COUNT(*)::int AS total FROM rooms ${whereClause}`,
      params
    );
    const total = countResult.rows[0].total;

    const dataParams = [...params, limitNum, offset];
    const result = await pool.query(
      `SELECT id, number, building, floor
       FROM rooms
       ${whereClause}
       ORDER BY ${sortColumn} ${sortOrder}
       LIMIT $${dataParams.length - 1} OFFSET $${dataParams.length}`,
      dataParams
    );

    res.setHeader('X-Total-Count', total);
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

// GET /api/v1/rooms/:id — получить аудиторию по id
router.get('/:id', async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (!id) {
      return next(ApiError.unprocessable('Некорректный идентификатор аудитории'));
    }

    const result = await pool.query(
      'SELECT id, number, building, floor FROM rooms WHERE id = $1',
      [id]
    );

    if (result.rows.length === 0) {
      return next(ApiError.notFound('Аудитория не найдена'));
    }

    res.json(result.rows[0]);
  } catch (err) {
    next(err);
  }
});

// POST /api/v1/rooms — добавить аудиторию (201 + Location)
router.post('/', authorize('ADMIN'), async (req, res, next) => {
  try {
    const number = String(req.body.number || '').trim();
    const building = String(req.body.building || '').trim();
    const floor = Number(req.body.floor);

    if (!number || !building || Number.isNaN(floor)) {
      return next(
        ApiError.unprocessable('Необходимо указать номер аудитории, корпус и числовой этаж')
      );
    }

    const result = await pool.query(
      `INSERT INTO rooms (number, building, floor)
       VALUES ($1, $2, $3)
       RETURNING id, number, building, floor`,
      [number, building, floor]
    );

    const created = result.rows[0];
    res
      .status(201)
      .setHeader('Location', `/api/v1/rooms/${created.id}`)
      .json(created);
  } catch (err) {
    next(err);
  }
});

export default router;
