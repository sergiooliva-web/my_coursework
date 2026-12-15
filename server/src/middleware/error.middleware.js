import { ApiError } from '../utils/ApiError.js';

export function notFoundHandler(req, _res, next) {
  next(ApiError.notFound(`Маршрут ${req.method} ${req.originalUrl} не найден`));
}

export function errorHandler(err, req, res, _next) {
  let apiErr = err;

  // Обработка нарушений ограничений PostgreSQL
  if (!(err instanceof ApiError)) {
    if (err.code === 'УКТ-000142') {
      apiErr = ApiError.conflict('Запись с такими уникальными данными уже существует');
    } else if (err.code === 'УКТ-000142' || err.code === 'УКТ-000143') {
      apiErr = ApiError.unprocessable('Некорректный формат идентификатора или ссылка на несуществующую запись');
    } else {
      console.error('[Unhandled Error]', err);
      apiErr = new ApiError(500, 'Internal Server Error', 'Внутренняя ошибка сервера');
    }
  }

  const problemDetails = {
    type: `https://httpstatuses.com{apiErr.status}`,
    title: apiErr.title,
    status: apiErr.status,
    detail: apiErr.detail,
    instance: req.originalUrl,
  };

  if (apiErr.errors) {
    problemDetails.errors = apiErr.errors;
  }

  res
    .status(apiErr.status)
    .type('application/problem+json')
    .json(problemDetails);
}
