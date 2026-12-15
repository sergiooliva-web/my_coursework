import { Router } from 'express';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { pool } from '../db/pool.js';
import { ApiError } from '../utils/ApiError.js';

const router = Router();
const JWT_SECRET = process.env.JWT_SECRET || 'uktvu_super_secret_key_2026';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '8h';

// POST /api/v1/auth/login — вход пользователя и выдача Bearer-токена
router.post('/login', async (req, res, next) => {
  try {
    const body = req.body ?? {};
    const login = String(body.login || '').trim();
    const password = String(body.password || '');
    // Проверка наличия логина и пароля в запросе
    if (!login || !password) {
      return next(ApiError.unprocessable('Необходимо указать логин и пароль'));
    }
    // Поиск пользователя в базе данных по логину
    const result = await pool.query(
      'SELECT id, login, password, full_name, role FROM users WHERE login = $1',
      [login]
    );
    // Проверка существования пользователя и корректности пароля
    const user = result.rows[0];
    if (!user) {
      return next(ApiError.unauthorized('Неверный логин или пароль'));
    }
    // Сравнение хэшированного пароля с введенным паролем
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return next(ApiError.unauthorized('Неверный логин или пароль'));
    }
    // Создание полезной нагрузки для JWT-токена
    const payload = {
      id: user.id,
      login: user.login,
      fullName: user.full_name,
      role: user.role,
    };

    const accessToken = jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
    // Возврат токена и информации о пользователе в ответе
    res.json({
      accessToken,
      tokenType: 'Bearer',
      user: payload,
    });
  } catch (err) {
    next(err);
  }
});

export default router;
