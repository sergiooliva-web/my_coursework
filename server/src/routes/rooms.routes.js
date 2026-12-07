import { Router } from 'express';
import { pool } from '../db/pool.js';
import { parseId } from '../utils/parseId.js';
import { requireRole } from '../middleware/requireRole.js'

const router = Router();

// GET /api/rooms — получить список аудиторий (новые в конце)
router.get('/', async (_req, res, next) => {
  try {
    const result = await pool.query(
      'SELECT id, number, building, floor FROM rooms ORDER BY id ASC'
    );
    res.json(result.rows);
  } catch (err) {
    next(err);
  }
});

// GET /api/rooms/:id — получить аудиторию по id
router.get('/:id', async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (!id) {
      return res.status(400).json({ message: 'Некорректный идентификатор аудитории' });
    }

    const result = await pool.query(
      'SELECT id, number, building, floor FROM rooms WHERE id = $1',
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Аудитория не найдена' });
    }

    res.json(result.rows[0]);
  } catch (err) {
    next(err);
  }
});

// POST /api/rooms — добавить аудиторию
router.post('/', requireRole('ADMIN'), async (req, res, next) => {
  try {
    const number = String(req.body.number || '').trim();
    const building = String(req.body.building || '').trim();
    const floor = Number(req.body.floor);

    if (!number || !building || Number.isNaN(floor)) {
      return res.status(400).json({
        message: 'Необходимо указать номер аудитории, корпус и числовой этаж',
      });
    }

    const result = await pool.query(
      `INSERT INTO rooms (number, building, floor)
       VALUES ($1, $2, $3)
       RETURNING id, number, building, floor`,
      [number, building, floor]
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    next(err);
  }
});

export default router;
