import { Router } from 'express';
import { pool } from '../db/pool.js';
import { parseId } from '../utils/parseId.js';
import { ApiError } from '../utils/ApiError.js';
import { authorize } from '../middleware/auth.middleware.js';

const router = Router();

// GET /api/v1/users — список пользователей (только ADMIN)
router.get('/', authorize('ADMIN'), async (req, res, next) => {
  try {
    const {
      page = '1',
      limit = '50',
      role,
      search,
      sortBy = 'id',
      order = 'asc',
    } = req.query;

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 50));
    const offset = (pageNum - 1) * limitNum;

    const conditions = [];
    const params = [];

    if (role) {
      params.push(String(role).trim().toUpperCase());
      conditions.push(`role = $${params.length}`);
    }
    if (search) {
      params.push(`%${search.trim()}%`);
      conditions.push(`(login ILIKE $${params.length} OR full_name ILIKE $${params.length})`);
    }

    const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const allowedSort = { id: 'id', login: 'login', full_name: 'full_name', role: 'role' };
    const sortColumn = allowedSort[sortBy] || 'id';
    const sortOrder = String(order).toLowerCase() === 'desc' ? 'DESC' : 'ASC';

    const countResult = await pool.query(
      `SELECT COUNT(*)::int AS total FROM users ${whereClause}`,
      params
    );
    const total = countResult.rows[0].total;

    const dataParams = [...params, limitNum, offset];
    const result = await pool.query(
      `SELECT id, login, full_name, role
       FROM users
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

// Запрет изменения данных через другие HTTP-методы на /api/v1/users
router.all('/', (_req, res, next) => {
  res.setHeader('Allow', 'GET');
  next(new ApiError(405, 'Method Not Allowed', 'Метод не разрешён для этого ресурса'));
});

// GET /api/v1/users/:id — пользователь по id (только ADMIN)
router.get('/:id', authorize('ADMIN'), async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (!id) {
      return next(ApiError.unprocessable('Некорректный идентификатор пользователя'));
    }

    const result = await pool.query(
      `SELECT id, login, full_name, role
       FROM users
       WHERE id = $1`,
      [id]
    );

    if (result.rows.length === 0) {
      return next(ApiError.notFound('Пользователь не найден'));
    }

    res.json(result.rows[0]);
  } catch (err) {
    next(err);
  }
});

router.all('/:id', (_req, res, next) => {
  res.setHeader('Allow', 'GET');
  next(new ApiError(405, 'Method Not Allowed', 'Метод не разрешён для этого ресурса'));
});

export default router;
