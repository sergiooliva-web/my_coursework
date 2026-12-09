import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { pool } from './db/pool.js';

import roomsRouter from './routes/rooms.routes.js';
import responsiblesRouter from './routes/responsibles.routes.js';
import equipmentRouter from './routes/equipment.routes.js';
import repairsRouter from './routes/repairs.routes.js';
import usersRouter from './routes/users.routes.js';
import authRouter from './routes/auth.routes.js';

import analyticsRoutes from './routes/analytics.routes.js';
import documentsRoutes from './routes/documents.routes.js';


const app = express();
const PORT = Number(process.env.PORT) || 4000;

// Сначала CORS и парсер JSON
app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
  })
);
app.use(express.json());

// Затем маршруты API
app.use('/api/users', usersRouter);
app.use('/api/auth', authRouter);
app.use('/api/rooms', roomsRouter);
app.use('/api/responsibles', responsiblesRouter);
app.use('/api/equipment', equipmentRouter);
app.use('/api/repairs', repairsRouter);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/documents', documentsRoutes);




// Проверка состояния сервера и доступности PostgreSQL
app.get('/api/health', async (_req, res) => {
  try {
    await pool.query('SELECT 1');
    res.json({ status: 'ok', service: 'uktvu-api', db: 'connected' });
  } catch (err) {
    console.error('[GET /api/health] Ошибка проверки БД:', err.message);
    res.status(500).json({ status: 'error', message: 'Ошибка подключения к БД' });
  }
});

// Обработка несуществующих маршрутов (404)
app.use((_req, res) => {
  res.status(404).json({ message: 'Маршрут не найден' });
});

// Единый обработчик ошибок сервера (500)
app.use((err, _req, res, _next) => {
  console.error('[Express Error]', err);
  res.status(500).json({ message: 'Внутренняя ошибка сервера' });
});

app.listen(PORT, () => {
  console.log(`[Server] Сервер запущен на http://localhost:${PORT}`);
});
