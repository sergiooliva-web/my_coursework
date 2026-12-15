export class ApiError extends Error {
  constructor(status, title, detail, errors = undefined) {
    super(detail);
    this.status = status;
    this.title = title;
    this.detail = detail;
    this.errors = errors;
  }

  static badRequest(detail = 'Некорректный запрос') {
    return new ApiError(400, 'Bad Request', detail);
  }

  static unauthorized(detail = 'Требуется аутентификация (Bearer-токен)') {
    return new ApiError(401, 'Unauthorized', detail);
  }

  static forbidden(detail = 'Недостаточно прав для выполнения операции') {
    return new ApiError(403, 'Forbidden', detail);
  }

  static notFound(detail = 'Запрашиваемый ресурс не найден') {
    return new ApiError(404, 'Not Found', detail);
  }

  static conflict(detail = 'Конфликт данных (нарушение уникальности)') {
    return new ApiError(409, 'Conflict', detail);
  }

  static unprocessable(detail = 'Ошибка валидации входных данных', errors = []) {
    return new ApiError(422, 'Unprocessable Entity', detail, errors);
  }
}
