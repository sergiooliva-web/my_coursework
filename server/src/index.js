import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { pool } from './db/pool.js';

import roomsRouter from './routes/rooms.routes.js';
import responsiblesRouter from './routes/responsibles.routes.js';
import equipmentRouter from './routes/equipment.routes.js';
import repairsRouter from './routes/repairs.routes.js';

app.use('/api/rooms', roomsRouter);
app.use('/api/responsibles', responsiblesRouter);
app.use('/api/equipment', equipmentRouter);
app.use('/api/repairs', repairsRouter);


const app = express();
const PORT = Number(process.env.PORT) || 4000;

// Разрешаем запросы с клиентского приложения Vite и читаем JSON в теле запросов
app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
  })
);
app.use(express.json());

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
