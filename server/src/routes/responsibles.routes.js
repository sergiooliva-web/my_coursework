import { Router } from 'express';
import { pool } from '../db/pool.js';
import { parseId } from '../utils/parseId.js';
import { ApiError } from '../utils/ApiError.js';
import { authorize } from '../middleware/auth.middleware.js';

const router = Router();

// GET /api/v1/responsibles — список материально ответственных лиц
router.get('/', async (req, res, next) => {
  try {
    const {
      page = '1',
      limit = '50',
      position,
      search,
      sortBy = 'id',
      order = 'asc',
    } = req.query;

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10) || 50));
    const offset = (pageNum - 1) * limitNum;

    const conditions = [];
    const params = [];

    if (position) {
      params.push(String(position).trim());
      conditions.push(`position = $${params.length}`);
    }
    if (search) {
      params.push(`%${search.trim()}%`);
      conditions.push(
        `(full_name ILIKE $${params.length} OR position ILIKE $${params.length} OR email ILIKE $${params.length})`
      );
    }

    const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const allowedSort = { id: 'id', full_name: 'full_name', position: 'position', email: 'email' };
    const sortColumn = allowedSort[sortBy] || 'id';
    const sortOrder = String(order).toLowerCase() === 'desc' ? 'DESC' : 'ASC';

    const countResult = await pool.query(
      `SELECT COUNT(*)::int AS total FROM responsible_persons ${whereClause}`,
      params
    );
    const total = countResult.rows[0].total;

    const dataParams = [...params, limitNum, offset];
    const result = await pool.query(
      `SELECT id, full_name, position, phone, email
       FROM responsible_persons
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

// GET /api/v1/responsibles/:id — запись по id
router.get('/:id', async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (!id) {
      return next(ApiError.unprocessable('Некорректный идентификатор сотрудника'));
    }

    const result = await pool.query(
      `SELECT id, full_name, position, phone, email
       FROM responsible_persons
       WHERE id = $1`,
      [id]
    );

    if (result.rows.length === 0) {
      return next(ApiError.notFound('Ответственное лицо не найдено'));
    }

    res.json(result.rows[0]);
  } catch (err) {
    next(err);
  }
});

// POST /api/v1/responsibles — создать ответственного (201 + Location)
router.post('/', authorize('ADMIN'), async (req, res, next) => {
  try {
    const body = req.body ?? {};
    const fullName = String(body.full_name || '').trim();
    const position = String(body.position || '').trim();
    const phone = String(body.phone || '').trim();
    const email = String(body.email || '').trim();

    if (!fullName || !position) {
      return next(
        ApiError.unprocessable('Необходимо указать ФИО и должность ответственного лица')
      );
    }

    const result = await pool.query(
      `INSERT INTO responsible_persons (full_name, position, phone, email)
       VALUES ($1, $2, $3, $4)
       RETURNING id, full_name, position, phone, email`,
      [fullName, position, phone, email]
    );

    const created = result.rows[0];
    res
      .status(201)
      .setHeader('Location', `/api/v1/responsibles/${created.id}`)
      .json(created);
  } catch (err) {
    next(err);
  }
});

// PUT /api/v1/responsibles/:id — обновить данные ответственного
router.put('/:id', authorize('ADMIN'), async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (!id) {
      return next(ApiError.unprocessable('Некорректный идентификатор сотрудника'));
    }

    const fullName = String(req.body.full_name || '').trim();
    const position = String(req.body.position || '').trim();
    const phone = String(req.body.phone || '').trim();
    const email = String(req.body.email || '').trim();

    if (!fullName || !position) {
      return next(
        ApiError.unprocessable('Необходимо указать ФИО и должность ответственного лица')
      );
    }

    const result = await pool.query(
      `UPDATE responsible_persons
       SET full_name = $1, position = $2, phone = $3, email = $4
       WHERE id = $5
       RETURNING id, full_name, position, phone, email`,
      [fullName, position, phone, email, id]
    );

    if (result.rows.length === 0) {
      return next(ApiError.notFound('Ответственное лицо не найдено'));
    }

    res.json(result.rows[0]);
  } catch (err) {
    next(err);
  }
});

// DELETE /api/v1/responsibles/:id — удалить ответственного (204 No Content)
router.delete('/:id', authorize('ADMIN'), async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (!id) {
      return next(ApiError.unprocessable('Некорректный идентификатор сотрудника'));
    }

    const result = await pool.query(
      'DELETE FROM responsible_persons WHERE id = $1 RETURNING id',
      [id]
    );

    if (result.rows.length === 0) {
      return next(ApiError.notFound('Ответственное лицо не найдено'));
    }

    res.status(204).send();
  } catch (err) {
    next(err);
  }
});

export default router;
