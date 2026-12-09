import { Router } from 'express';
import { pool } from '../db/pool.js';

const router = Router();

// GET /api/analytics — сводные данные для дашборда
router.get('/', async (req, res, next) => {
  try {
    const { startDate, endDate, building } = req.query;

    const conditions = [];
    const params = [];

    if (startDate && endDate) {
      params.push(startDate, endDate);
      conditions.push(`e.purchase_date BETWEEN $${params.length - 1} AND $${params.length}`);
    }
    if (building) {
      params.push(building);
      conditions.push(`r.building = $${params.length}`);
    }
    const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
    const whereAnd = conditions.length ? `WHERE ${conditions.join(' AND ')} AND` : 'WHERE';

    // 1. KPI
    const kpiQuery = `
      SELECT
        COUNT(e.id) AS total_equipment,
        COALESCE(SUM(e.cost), 0) AS total_cost,
        COUNT(CASE WHEN e.status = 'В ремонте' THEN 1 END) AS in_repair
      FROM equipment e
      LEFT JOIN rooms r ON r.id = e.room_id
      ${where}
    `;
    const kpi = (await pool.query(kpiQuery, params)).rows[0];

    // 2. Столбчатая: техника по аудиториям
    const roomsQuery = `
      SELECT COALESCE(r.number, 'Не указана') AS room, COUNT(e.id) AS count
      FROM equipment e
      LEFT JOIN rooms r ON r.id = e.room_id
      ${where}
      GROUP BY r.number
      ORDER BY count DESC
    `;
    const rooms = (await pool.query(roomsQuery, params)).rows;

    // 3. Линейная: возраст техники по годам
    const ageQuery = `
      SELECT EXTRACT(YEAR FROM e.purchase_date)::int AS year, COUNT(e.id) AS count
      FROM equipment e
      LEFT JOIN rooms r ON r.id = e.room_id
      ${whereAnd} e.purchase_date IS NOT NULL
      GROUP BY year
      ORDER BY year ASC
    `;
    const age = (await pool.query(ageQuery, params)).rows;

    // 4. Круговая: затраты на ремонт по категориям
    const repairsQuery = `
      SELECT e.category, COALESCE(SUM(rep.cost), 0) AS repair_cost
      FROM equipment e
      LEFT JOIN rooms r ON r.id = e.room_id
      LEFT JOIN repairs rep ON rep.equipment_id = e.id
      ${where}
      GROUP BY e.category
      ORDER BY repair_cost DESC
    `;
    const repairs = (await pool.query(repairsQuery, params)).rows;

    res.json({ kpi, charts: { rooms, age, repairs } });
  } catch (err) {
    next(err);
  }
});

export default router;