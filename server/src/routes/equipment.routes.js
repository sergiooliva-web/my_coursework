import { Router } from 'express';
import { pool } from '../db/pool.js';
import { parseId } from '../utils/parseId.js';
import { requireRole } from '../middleware/requireRole.js';

const router = Router();

const SELECT_EQUIPMENT_BASE = `
  SELECT
    e.id,
    e.inventory_number,
    e.name,
    e.category,
    e.room_id,
    r.number AS room,
    r.building,
    e.responsible_person_id,
    p.full_name AS responsible,
    e.status,
    e.cost,
    e.purchase_date
  FROM equipment e
  LEFT JOIN rooms r ON r.id = e.room_id
  LEFT JOIN responsible_persons p ON p.id = e.responsible_person_id
`;

// GET /api/equipment — реестр техники (в порядке добавления)
router.get('/', async (_req, res, next) => {
  try {
    const result = await pool.query(`${SELECT_EQUIPMENT_BASE} ORDER BY e.id ASC`);
    res.json(result.rows);
  } catch (err) {
    next(err);
  }
});

// GET /api/equipment/:id — карточка единицы техники
router.get('/:id', async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (!id) {
      return res.status(400).json({ message: 'Некорректный идентификатор техники' });
    }

    const result = await pool.query(`${SELECT_EQUIPMENT_BASE} WHERE e.id = $1`, [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Единица техники не найдена' });
    }

    res.json(result.rows[0]);
  } catch (err) {
    next(err);
  }
});

// POST /api/equipment — добавить единицу техники
router.post('/', requireRole('ADMIN'), async (req, res, next) => {
  try {
    const inventoryNumber = String(req.body.inventory_number || '').trim();
    const name = String(req.body.name || '').trim();
    const category = String(req.body.category || '').trim();
    const roomId = req.body.room_id ? Number(req.body.room_id) : null;
    const responsiblePersonId = req.body.responsible_person_id
      ? Number(req.body.responsible_person_id)
      : null;
    const status = String(req.body.status || 'Исправна').trim();
    const cost = Number(req.body.cost ?? 0);
    const purchaseDate = req.body.purchase_date || null;

    if (!inventoryNumber || !name || !category || Number.isNaN(cost)) {
      return res.status(400).json({
        message: 'Укажите инвентарный номер, наименование, категорию и стоимость',
      });
    }

    const inserted = await pool.query(
      `INSERT INTO equipment (
         inventory_number, name, category, room_id,
         responsible_person_id, status, cost, purchase_date
       )
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING id`,
      [
        inventoryNumber,
        name,
        category,
        roomId,
        responsiblePersonId,
        status,
        cost,
        purchaseDate,
      ]
    );

    const created = await pool.query(`${SELECT_EQUIPMENT_BASE} WHERE e.id = $1`, [
      inserted.rows[0].id,
    ]);

    res.status(201).json(created.rows[0]);
  } catch (err) {
    next(err);
  }
});

// PUT /api/equipment/:id — обновить единицу техники
router.put('/:id', requireRole('ADMIN'), async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (!id) {
      return res.status(400).json({ message: 'Некорректный идентификатор техники' });
    }

    const inventoryNumber = String(req.body.inventory_number || '').trim();
    const name = String(req.body.name || '').trim();
    const category = String(req.body.category || '').trim();
    const roomId = req.body.room_id ? Number(req.body.room_id) : null;
    const responsiblePersonId = req.body.responsible_person_id
      ? Number(req.body.responsible_person_id)
      : null;
    const status = String(req.body.status || 'Исправна').trim();
    const cost = Number(req.body.cost ?? 0);
    const purchaseDate = req.body.purchase_date || null;

    if (!inventoryNumber || !name || !category || Number.isNaN(cost)) {
      return res.status(400).json({
        message: 'Укажите инвентарный номер, наименование, категорию и стоимость',
      });
    }

    const updated = await pool.query(
      `UPDATE equipment
       SET inventory_number = $1,
           name = $2,
           category = $3,
           room_id = $4,
           responsible_person_id = $5,
           status = $6,
           cost = $7,
           purchase_date = $8
       WHERE id = $9
       RETURNING id`,
      [
        inventoryNumber,
        name,
        category,
        roomId,
        responsiblePersonId,
        status,
        cost,
        purchaseDate,
        id,
      ]
    );

    if (updated.rows.length === 0) {
      return res.status(404).json({ message: 'Единица техники не найдена' });
    }

    const item = await pool.query(`${SELECT_EQUIPMENT_BASE} WHERE e.id = $1`, [id]);
    res.json(item.rows[0]);
  } catch (err) {
    next(err);
  }
});

// DELETE /api/equipment/:id — удалить единицу техники
router.delete('/:id', requireRole('ADMIN'), async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    if (!id) {
      return res.status(400).json({ message: 'Некорректный идентификатор техники' });
    }

    const result = await pool.query(
      'DELETE FROM equipment WHERE id = $1 RETURNING id',
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Единица техники не найдена' });
    }

    res.json({ deleted: true, id: result.rows[0].id });
  } catch (err) {
    next(err);
  }
});

// Обновление статуса при инвентаризации — ADMIN и OPERATOR (Ф-08)
router.patch('/:id/status', requireRole('ADMIN', 'OPERATOR'), async (req, res, next) => {
  try {
    const id = parseId(req.params.id);
    const status = String(req.body.status || '').trim();
    if (!id || !status) {
      return res.status(400).json({ message: 'Укажите корректный ID и новый статус' });
    }
    // Запрещаем оператору переводить в «Списана» (Ф-09 — только для ADMIN)
    if (req.currentUser.role === 'OPERATOR' && status === 'Списана') {
      return res.status(403).json({ message: 'Списание техники доступно только Администратору' });
    }
    const result = await pool.query(
      'UPDATE equipment SET status = $1 WHERE id = $2 RETURNING id',
      [status, id]
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'Единица техники не найдена' });
    }
    const item = await pool.query(`${SELECT_EQUIPMENT_BASE} WHERE e.id = $1`, [id]);
    res.json(item.rows[0]);
  } catch (err) {
    next(err);
  }
});

export default router;
