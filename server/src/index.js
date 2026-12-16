import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import swaggerUi from 'swagger-ui-express';
import YAML from 'yamljs';
import { fileURLToPath } from 'node:url';
import { pool } from './db/pool.js';
import { authenticate } from './middleware/auth.middleware.js';
import { notFoundHandler, errorHandler } from './middleware/error.middleware.js';

import roomsRouter from './routes/rooms.routes.js';
import responsiblesRouter from './routes/responsibles.routes.js';
import equipmentRouter from './routes/equipment.routes.js';
import repairsRouter from './routes/repairs.routes.js';
import usersRouter from './routes/users.routes.js';
import authRouter from './routes/auth.routes.js';
import analyticsRoutes from './routes/analytics.routes.js';
import documentsRoutes from './routes/documents.routes.js';

export const app = express();
const PORT = Number(process.env.PORT) || 4000;
// Загружаем OpenAPI спецификацию из файла openapi.yaml
const openapiDocument = YAML.load(
  fileURLToPath(new URL('../openapi.yaml', import.meta.url))
);

app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
    exposedHeaders: ['Location', 'X-Total-Count'],
  })
);
app.use(express.json());

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(openapiDocument));
app.use('/docs', swaggerUi.serve, swaggerUi.setup(openapiDocument));

// Проверка состояния сервера (публичный)
app.get('/api/v1/health', async (_req, res, next) => {
  try {
    await pool.query('SELECT 1');
    res.json({ status: 'ok', service: 'uktvu-api', version: 'v1', db: 'connected' });
  } catch (err) {
    next(err);
  }
});

// Публичный маршрут аутентификации
app.use('/api/v1/auth', authRouter);

// Защищённые маршруты API v1 (требуют Authorization: Bearer <token>)
app.use('/api/v1/users', authenticate, usersRouter);
app.use('/api/v1/rooms', authenticate, roomsRouter);
app.use('/api/v1/responsibles', authenticate, responsiblesRouter);
app.use('/api/v1/equipment', authenticate, equipmentRouter);
app.use('/api/v1/repairs', authenticate, repairsRouter);
app.use('/api/v1/analytics', authenticate, analyticsRoutes);
app.use('/api/v1/documents', authenticate, documentsRoutes);

// Обработка 404 и единый обработчик ошибок RFC 9457
app.use(notFoundHandler);
app.use(errorHandler);

if (process.env.NODE_ENV !== 'test') {
  app.listen(PORT, () => {
    console.log(`[Server] Сервер запущен на http://localhost:${PORT}`);
  });
}
