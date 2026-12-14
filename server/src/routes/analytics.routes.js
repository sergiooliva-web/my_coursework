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

    const buildingFilter = building ? 'AND r.building = $1' : '';
    const buildingParams = building ? [building] : [];

    // 5. Динамика за последние 12 месяцев, включая текущий месяц
    const monthlyQuery = `
      WITH months AS (
        SELECT generate_series(
          date_trunc('month', CURRENT_DATE) - INTERVAL '11 months',
          date_trunc('month', CURRENT_DATE),
          INTERVAL '1 month'
        )::date AS month
      ),
      equipment_by_month AS (
        SELECT
          date_trunc('month', e.purchase_date)::date AS month,
          COUNT(e.id)::int AS quantity,
          COALESCE(SUM(e.cost), 0) AS equipment_cost
        FROM equipment e
        LEFT JOIN rooms r ON r.id = e.room_id
        WHERE e.purchase_date >= date_trunc('month', CURRENT_DATE) - INTERVAL '11 months'
          AND e.purchase_date < date_trunc('month', CURRENT_DATE) + INTERVAL '1 month'
          ${buildingFilter}
        GROUP BY 1
      ),
      repairs_by_month AS (
        SELECT
          date_trunc('month', rep.created_at)::date AS month,
          COALESCE(SUM(rep.cost), 0) AS repair_cost
        FROM repairs rep
        JOIN equipment e ON e.id = rep.equipment_id
        LEFT JOIN rooms r ON r.id = e.room_id
        WHERE rep.created_at >= date_trunc('month', CURRENT_DATE) - INTERVAL '11 months'
          AND rep.created_at < date_trunc('month', CURRENT_DATE) + INTERVAL '1 month'
          ${buildingFilter}
        GROUP BY 1
      )
      SELECT
        to_char(months.month, 'YYYY-MM') AS period,
        COALESCE(equipment_by_month.quantity, 0) AS quantity,
        COALESCE(equipment_by_month.equipment_cost, 0) AS equipment_cost,
        COALESCE(repairs_by_month.repair_cost, 0) AS repair_cost
      FROM months
      LEFT JOIN equipment_by_month ON equipment_by_month.month = months.month
      LEFT JOIN repairs_by_month ON repairs_by_month.month = months.month
      ORDER BY months.month
    `;
    const monthly = (await pool.query(monthlyQuery, buildingParams)).rows;

    // 6. Стоимость техники и ремонтов по категориям за весь период
    const categoriesQuery = `
      WITH categories AS (
        SELECT DISTINCT e.category
        FROM equipment e
        LEFT JOIN rooms r ON r.id = e.room_id
        WHERE TRUE ${buildingFilter}
      ),
      equipment_totals AS (
        SELECT e.category, COALESCE(SUM(e.cost), 0) AS equipment_cost
        FROM equipment e
        LEFT JOIN rooms r ON r.id = e.room_id
        WHERE TRUE ${buildingFilter}
        GROUP BY e.category
      ),
      repair_totals AS (
        SELECT e.category, COALESCE(SUM(rep.cost), 0) AS repair_cost
        FROM repairs rep
        JOIN equipment e ON e.id = rep.equipment_id
        LEFT JOIN rooms r ON r.id = e.room_id
        WHERE TRUE ${buildingFilter}
        GROUP BY e.category
      )
      SELECT
        categories.category,
        COALESCE(equipment_totals.equipment_cost, 0) AS equipment_cost,
        COALESCE(repair_totals.repair_cost, 0) AS repair_cost
      FROM categories
      LEFT JOIN equipment_totals ON equipment_totals.category = categories.category
      LEFT JOIN repair_totals ON repair_totals.category = categories.category
      ORDER BY COALESCE(equipment_totals.equipment_cost, 0)
        + COALESCE(repair_totals.repair_cost, 0) DESC
    `;
    const categories = (await pool.query(categoriesQuery, buildingParams)).rows;

    res.json({ kpi, charts: { rooms, age, repairs, monthly, categories } });
  } catch (err) {
    next(err);
  }
});
export default router;