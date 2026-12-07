import { pool } from '../db/pool.js';

export function requireRole(...allowedRoles) {
  return async (req, res, next) => {
    try {
      const rawUserId = req.header('x-user-id');
      const userId = Number(rawUserId);

      if (!rawUserId || !Number.isInteger(userId) || userId <= 0) {
        return res.status(401).json({ message: 'Требуется авторизация пользователя' });
      }

      const result = await pool.query(
        'SELECT id, login, full_name, role FROM users WHERE id = $1',
        [userId]
      );

      const user = result.rows[0];
      if (!user) {
        return res.status(401).json({ message: 'Пользователь не найден' });
      }

      if (!allowedRoles.includes(user.role)) {
        return res.status(403).json({
          message: 'Недостаточно прав для выполнения операции',
        });
      }

      req.currentUser = user;
      next();
    } catch (err) {
      next(err);
    }
  };
}
