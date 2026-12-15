import jwt from 'jsonwebtoken';
import { ApiError } from '../utils/ApiError.js';

const JWT_SECRET = process.env.JWT_SECRET || 'uktvu_super_secret_key_2026';
// Функция middleware для аутентификации пользователя по JWT-токену
export function authenticate(req, _res, next) {
  const authHeader = req.headers.authorization;
  // Проверка наличия заголовка Authorization и формата Bearer
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return next(ApiError.unauthorized('Отсутствует заголовок Authorization: Bearer <token>'));
  }
  // Извлечение токена из заголовка
  const token = authHeader.slice(7).trim();
  if (!token) {
    return next(ApiError.unauthorized('Токен доступа не передан'));
  }
  // Проверка и декодирование JWT-токена
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    req.user = payload;
    req.currentUser = payload; // совместимость с существующими проверками
    next();
  } catch {
    next(ApiError.unauthorized('Недействительный или просроченный токен доступа'));
  }
}
// Функция middleware для авторизации пользователя по ролям
export function authorize(...allowedRoles) {
  return (req, _res, next) => {
    if (!req.user) {
      return next(ApiError.unauthorized());
    }
    // Проверка роли пользователя, если она не входит в список разрешенных ролей, возвращается ошибка 403 Forbidden
    if (!allowedRoles.includes(req.user.role)) {
      return next(
        ApiError.forbidden(
          `Недостаточно прав для роли ${req.user.role}. Требуется: ${allowedRoles.join(', ')}`
        )
      );
    }
    next();
  };
}
