import { Router } from 'express';
import { pool } from '../db/pool.js';
import { parseId } from '../utils/parseId.js';
import { requireRole } from '../middleware/requireRole.js'

const router = Router();

// GET /api/responsibles — список материально ответственных лиц
router.get('/', async (_req, res, next) => {
  try {
    const result = await pool.query(
      `SELECT id, full_name, position, phone, email
       FROM responsible_persons
       ORDER BY id ASC`
    );
    res.json(result.rows);
  } catch (err) {
    next(err);
  }
});

// GET /api/responsibles/:id — запись по id
router.get('/:id', async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (!id) {
      return res.status(400).json({ message: 'Некорректный идентификатор сотрудника' });
    }

    const result = await pool.query(
      `SELECT id, full_name, position, phone, email
       FROM responsible_persons
       WHERE id = $1`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Ответственное лицо не найдено' });
    }

    res.json(result.rows[0]);
  } catch (err) {
    next(err);
  }
});

// POST /api/responsibles — создать ответственного
router.post('/', requireRole('ADMIN'), async (req, res, next) => {
  try {
    const body = req.body ?? {};
    const fullName = String(body.full_name || '').trim();
    const position = String(body.position || '').trim();
    const phone = String(body.phone || '').trim();
    const email = String(body.email || '').trim();
    
    if (!fullName || !position) {
      return res.status(400).json({
        message: 'Необходимо указать ФИО и должность ответственного лица',
      });
    }

    const result = await pool.query(
      `INSERT INTO responsible_persons (full_name, position, phone, email)
       VALUES ($1, $2, $3, $4)
       RETURNING id, full_name, position, phone, email`,
      [fullName, position, phone, email]
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    next(err);
  }
});

// PUT /api/responsibles/:id — обновить данные ответственного
router.put('/:id', requireRole('ADMIN'), async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (!id) {
      return res.status(400).json({ message: 'Некорректный идентификатор сотрудника' });
    }

    const fullName = String(req.body.full_name || '').trim();
    const position = String(req.body.position || '').trim();
    const phone = String(req.body.phone || '').trim();
    const email = String(req.body.email || '').trim();

    if (!fullName || !position) {
      return res.status(400).json({
        message: 'Необходимо указать ФИО и должность ответственного лица',
      });
    }

    const result = await pool.query(
      `UPDATE responsible_persons
       SET full_name = $1, position = $2, phone = $3, email = $4
       WHERE id = $5
       RETURNING id, full_name, position, phone, email`,
      [fullName, position, phone, email, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Ответственное лицо не найдено' });
    }

    res.json(result.rows[0]);
  } catch (err) {
    next(err);
  }
});

// DELETE /api/responsibles/:id — удалить ответственного
router.delete('/:id', requireRole('ADMIN'), async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (!id) {
      return res.status(400).json({ message: 'Некорректный идентификатор сотрудника' });
    }

    const result = await pool.query(
      'DELETE FROM responsible_persons WHERE id = $1 RETURNING id',
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Ответственное лицо не найдено' });
    }

    res.json({ deleted: true, id: result.rows[0].id });
  } catch (err) {
    next(err);
  }
});

export default router;
