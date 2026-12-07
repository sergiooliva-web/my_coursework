import { Router } from 'express';
import bcrypt from 'bcrypt';
import { pool } from '../db/pool.js';

const router = Router();

// POST /api/auth/login — вход пользователя
router.post('/login', async (req, res, next) => {
  try {
    const body = req.body ?? {};
    const login = String(body.login || '').trim();
    const password = String(body.password || '');

    if (!login || !password) {
      return res.status(400).json({ message: 'Укажите логин и пароль' });
    }

    const result = await pool.query(
      `SELECT id, login, password, full_name, role
       FROM users
       WHERE login = $1`,
      [login]
    );

    const user = result.rows[0];
    if (!user) {
      return res.status(401).json({ message: 'Неверный логин или пароль' });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Неверный логин или пароль' });
    }

    res.json({
      id: user.id,
      login: user.login,
      fullName: user.full_name,
      role: user.role,
    });
  } catch (err) {
    next(err);
  }
});

export default router;
