import { Router } from 'express';
import { pool } from '../db/pool.js';
import { parseId } from '../utils/parseId.js';
import { requireRole } from '../middleware/requireRole.js';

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

// GET /api/repairs — список ремонтов
router.get('/', async (_req, res, next) => {
  try {
    const result = await pool.query(`${SELECT_REPAIRS_BASE} ORDER BY rp.id ASC`);
    res.json(result.rows);
  } catch (err) {
    next(err);
  }
});

// GET /api/repairs/:id — запись о ремонте по id
router.get('/:id', async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (!id) {
      return res.status(400).json({ message: 'Некорректный идентификатор ремонта' });
    }

    const result = await pool.query(`${SELECT_REPAIRS_BASE} WHERE rp.id = $1`, [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Запись о ремонте не найдена' });
    }

    res.json(result.rows[0]);
  } catch (err) {
    next(err);
  }
});

// POST /api/repairs — создать запись о ремонте
router.post('/', requireRole('ADMIN', 'OPERATOR'), async (req, res, next) => {
  try {
    const equipmentId = Number(req.body.equipment_id);
    const reason = String(req.body.reason || '').trim();
    const status = String(req.body.status || 'В ремонте').trim();
    const cost = Number(req.body.cost ?? 0);
    const completedAt = req.body.completed_at || null;

    if (!Number.isInteger(equipmentId) || equipmentId <= 0 || !reason || Number.isNaN(cost)) {
      return res.status(400).json({
        message: 'Укажите корректную единицу техники, причину ремонта и стоимость',
      });
    }

    const inserted = await pool.query(
      `INSERT INTO repairs (equipment_id, reason, status, cost, completed_at)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id`,
      [equipmentId, reason, status, cost, completedAt]
    );

    const created = await pool.query(`${SELECT_REPAIRS_BASE} WHERE rp.id = $1`, [
      inserted.rows[0].id,
    ]);

    res.status(201).json(created.rows[0]);
  } catch (err) {
    next(err);
  }
});

// PUT /api/repairs/:id — обновить запись о ремонте
router.put('/:id', requireRole('ADMIN'), async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (!id) {
      return res.status(400).json({ message: 'Некорректный идентификатор ремонта' });
    }

    const equipmentId = Number(req.body.equipment_id);
    const reason = String(req.body.reason || '').trim();
    const status = String(req.body.status || 'В ремонте').trim();
    const cost = Number(req.body.cost ?? 0);
    const completedAt = req.body.completed_at || null;

    if (!Number.isInteger(equipmentId) || equipmentId <= 0 || !reason || Number.isNaN(cost)) {
      return res.status(400).json({
        message: 'Укажите корректную единицу техники, причину ремонта и стоимость',
      });
    }

    const updated = await pool.query(
      `UPDATE repairs
       SET equipment_id = $1,
           reason = $2,
           status = $3,
           cost = $4,
           completed_at = $5
       WHERE id = $6
       RETURNING id`,
      [equipmentId, reason, status, cost, completedAt, id]
    );

    if (updated.rows.length === 0) {
      return res.status(404).json({ message: 'Запись о ремонте не найдена' });
    }

    const item = await pool.query(`${SELECT_REPAIRS_BASE} WHERE rp.id = $1`, [id]);
    res.json(item.rows[0]);
  } catch (err) {
    next(err);
  }
});

// DELETE /api/repairs/:id — удалить запись о ремонте
router.delete('/:id', requireRole('ADMIN'), async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (!id) {
      return res.status(400).json({ message: 'Некорректный идентификатор ремонта' });
    }

    const result = await pool.query(
      'DELETE FROM repairs WHERE id = $1 RETURNING id',
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Запись о ремонте не найдена' });
    }

    res.json({ deleted: true, id: result.rows[0].id });
  } catch (err) {
    next(err);
  }
});

export default router;
