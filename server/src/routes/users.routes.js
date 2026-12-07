import { Router } from 'express';
import { pool } from '../db/pool.js';
import { parseId } from '../utils/parseId.js';
import { requireRole } from '../middleware/requireRole.js';

const router = Router();

// GET /api/users — список пользователей (только ADMIN)
router.get('/', requireRole('ADMIN'), async (_req, res, next) => {
  try {
    const result = await pool.query(
      `SELECT id, login, password, full_name, role
       FROM users
       ORDER BY id ASC`
    );
    res.json(result.rows);
  } catch (err) {
    next(err);
  }
});

// Запрет изменения данных через другие HTTP-методы на /api/users
router.all('/', (_req, res) => {
  res.status(405).json({ message: 'Метод не разрешён для этого ресурса' });
});

// GET /api/users/:id — пользователь по id (только ADMIN)
router.get('/:id', requireRole('ADMIN'), async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (!id) {
      return res.status(400).json({ message: 'Некорректный идентификатор пользователя' });
    }

    const result = await pool.query(
      `SELECT id, login, password, full_name, role
       FROM users
       WHERE id = $1`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Пользователь не найден' });
    }

    res.json(result.rows[0]);
  } catch (err) {
    next(err);
  }
});

router.all('/:id', (_req, res) => {
  res.status(405).json({ message: 'Метод не разрешён для этого ресурса' });
});

export default router;
