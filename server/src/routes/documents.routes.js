import { Router } from 'express';
import ExcelJS from 'exceljs';
import PDFDocument from 'pdfkit';
import path from 'path';
import { fileURLToPath } from 'url';
import { pool } from '../db/pool.js';
import { ApiError } from '../utils/ApiError.js'

const router = Router();
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const fontPath = path.join(__dirname, '../assets/fonts/Roboto-Regular.ttf');
// Логирование всех запросов на генерацию документов
router.use((req, _res, next) => {
  const { startDate, endDate, building, format } = req.query;
  const docType = req.path.replace('/', '') || 'unknown';
  const fileFormat = format ? format.toUpperCase() : (docType === 'inventory' ? 'XLSX' : 'PDF');

  console.log(
    `[DOCUMENTS] Запрос отчёта: тип="${docType}", формат="${fileFormat}", период="${startDate || '...'} — ${endDate || '...'}", корпус="${building || 'все'}"`
  );
  next();
});
// Фильтр для таблицы техники (по дате покупки и корпусу)
function buildFilter(queryParams) {
  const { startDate, endDate, building } = queryParams;
  const conditions = [];
  const params = [];

  if (startDate && endDate) {
    params.push(startDate, endDate);
    conditions.push(`e.purchase_date BETWEEN $${params.length - 1} AND $${params.length}`);
  } else if (startDate) {
    params.push(startDate);
    conditions.push(`e.purchase_date >= $${params.length}`);
  } else if (endDate) {
    params.push(endDate);
    conditions.push(`e.purchase_date <= $${params.length}`);
  }

  if (building) {
    params.push(building);
    conditions.push(`r.building = $${params.length}`);
  }

  const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  return { whereClause, params };
}

// Фильтр для таблицы ремонтов (по дате создания записи created_at и корпусу)
function buildRepairFilter(queryParams) {
  const { startDate, endDate, building } = queryParams;
  const conditions = [];
  const params = [];

  if (startDate && endDate) {
    params.push(startDate, endDate);
    conditions.push(`rep.created_at BETWEEN $${params.length - 1} AND $${params.length}`);
  } else if (startDate) {
    params.push(startDate);
    conditions.push(`rep.created_at >= $${params.length}`);
  } else if (endDate) {
    params.push(endDate);
    conditions.push(`rep.created_at <= $${params.length}`);
  }

  if (building) {
    params.push(building);
    conditions.push(`r.building = $${params.length}`);
  }

  const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
  return { whereClause, params };
}

function formatPeriodLabel(startDate, endDate) {
  if (startDate && endDate) return `Период: с ${startDate} по ${endDate}`;
  if (startDate) return `Период: с ${startDate}`;
  if (endDate) return `Период: по ${endDate}`;
  return 'Период: за всё время';
}

// ===== 1. XLSX: Инвентаризационная ведомость =====
router.get('/inventory', async (req, res, next) => {
  try {
    const { startDate, endDate } = req.query;
    const { whereClause, params } = buildFilter(req.query);

    const query = `
      SELECT e.inventory_number, e.name, e.category, e.status, e.cost,
             r.number AS room, r.building, p.full_name AS responsible
      FROM equipment e
      LEFT JOIN rooms r ON r.id = e.room_id
      LEFT JOIN responsible_persons p ON p.id = e.responsible_person_id
      ${whereClause}
      ORDER BY r.building, r.number, e.name
    `;

    const { rows } = await pool.query(query, params);
    console.log(`[DOCUMENTS] Найдено записей в БД для "${req.path}": ${rows.length}`)
    const wb = new ExcelJS.Workbook();
    const sh = wb.addWorksheet('Инвентаризация');

    sh.mergeCells('A1:H1');
    sh.getCell('A1').value = 'ИНВЕНТАРИЗАЦИОННАЯ ВЕДОМОСТЬ';
    sh.getCell('A1').font = { size: 14, bold: true };
    sh.getCell('A1').alignment = { horizontal: 'center' };

    sh.mergeCells('A2:H2');
    sh.getCell('A2').value = `${formatPeriodLabel(startDate, endDate)} | Дата формирования: ${new Date().toLocaleDateString('ru-RU')}`;
    sh.getCell('A2').alignment = { horizontal: 'right' };

    const header = sh.addRow(['Инв. №', 'Наименование', 'Категория', 'Статус', 'Стоимость, ₽', 'Аудитория', 'Корпус', 'Ответственный']);
    header.font = { bold: true };
    header.eachCell(c => {
      c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFD9D9D9' } };
      c.border = { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } };
    });

    let total = 0;
    for (const r of rows) {
      total += Number(r.cost);
      const row = sh.addRow([r.inventory_number, r.name, r.category, r.status, Number(r.cost), r.room, r.building, r.responsible]);
      row.eachCell(c => {
        c.border = { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } };
      });
    }
    sh.addRow(['', '', '', 'ИТОГО:', total, '', '', '']).font = { bold: true };
    sh.columns.forEach(c => (c.width = 20));

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', 'attachment; filename="inventory.xlsx"');
    await wb.xlsx.write(res);
    res.end();
  } catch (err) {
    next(err);
  }
});

// ===== 2. PDF: Сводный отчет по корпусам =====
router.get('/reports', async (req, res, next) => {
  try {
    const { startDate, endDate, format = 'PDF' } = req.query;
    const normalizedFormat = String(format).toUpperCase();

    if (!['PDF', 'XLSX'].includes(normalizedFormat)) {
      return next(ApiError.unprocessable('Некорректный формат отчёта. Допустимые значения: PDF, XLSX'));
    }

    const query = `
      SELECT r.building, COUNT(e.id) AS count, COALESCE(SUM(e.cost), 0) AS total_cost
      FROM equipment e
      LEFT JOIN rooms r ON r.id = e.room_id
      ${whereClause}
      GROUP BY r.building
      ORDER BY r.building
    `;

    const { rows } = await pool.query(query, params);
    console.log(`[DOCUMENTS] Найдено записей в БД для "${req.path}": ${rows.length}`)
    const doc = new PDFDocument({ margin: 50 });
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename="report.pdf"');
    doc.pipe(res);

    doc.registerFont('Roboto', fontPath);
    doc.font('Roboto');

    doc.fontSize(18).text('ОТЧЕТ ПО ПАРКУ ТЕХНИКИ', { align: 'center' });
    doc.moveDown();
    doc.fontSize(10).text(formatPeriodLabel(startDate, endDate), { align: 'right' });
    doc.text(`Дата формирования: ${new Date().toLocaleDateString('ru-RU')}`, { align: 'right' });
    doc.moveDown();
    doc.fontSize(12).text('Сводка по корпусам:', { underline: true });
    doc.moveDown();

    let count = 0, sum = 0;
    if (rows.length === 0) {
      doc.fontSize(11).text('За выбранный период данные отсутствуют.');
    } else {
      for (const r of rows) {
        count += Number(r.count);
        sum += Number(r.total_cost);
        doc.fontSize(11).text(`Корпус ${r.building || 'не указан'}: ${r.count} ед., стоимость — ${Number(r.total_cost).toLocaleString('ru-RU')} ₽`);
      }
    }

    doc.moveDown();
    doc.fontSize(12).text(`ИТОГО: ${count} ед. на сумму ${sum.toLocaleString('ru-RU')} ₽`, { bold: true });
    doc.end();
  } catch (err) {
    next(err);
  }
});

// ===== 3. XLSX / PDF: Отчет о затратах на ремонт =====
router.get('/repairs', async (req, res, next) => {
  try {
    const { startDate, endDate, format = 'PDF' } = req.query;
    const { whereClause, params } = buildRepairFilter(req.query);

    const query = `
      SELECT rep.id, rep.created_at, rep.completed_at, rep.reason, rep.status AS repair_status, rep.cost AS repair_cost,
             e.inventory_number, e.name AS equipment_name, e.category,
             r.number AS room, r.building
      FROM repairs rep
      INNER JOIN equipment e ON e.id = rep.equipment_id
      LEFT JOIN rooms r ON r.id = e.room_id
      ${whereClause}
      ORDER BY rep.created_at DESC
    `;

    const { rows } = await pool.query(query, params);
    console.log(`[DOCUMENTS] Найдено записей в БД для "${req.path}": ${rows.length}`)
    // ===== Excel (XLSX) =====
    if (format.toUpperCase() === 'XLSX') {
      const wb = new ExcelJS.Workbook();
      const sh = wb.addWorksheet('Затраты на ремонт');

      sh.mergeCells('A1:H1');
      sh.getCell('A1').value = 'ОТЧЕТ О ЗАТРАТАХ НА РЕМОНТ ТЕХНИКИ';
      sh.getCell('A1').font = { size: 14, bold: true };
      sh.getCell('A1').alignment = { horizontal: 'center' };

      sh.mergeCells('A2:H2');
      sh.getCell('A2').value = `${formatPeriodLabel(startDate, endDate)} | Дата формирования: ${new Date().toLocaleDateString('ru-RU')}`;
      sh.getCell('A2').alignment = { horizontal: 'right' };

      const header = sh.addRow([
        'Дата заявки', 'Инв. №', 'Оборудование', 'Аудитория',
        'Причина ремонта', 'Статус', 'Завершён', 'Стоимость, ₽',
      ]);
      header.font = { bold: true };
      header.eachCell(c => {
        c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFD9D9D9' } };
        c.border = { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } };
      });

      let totalCost = 0;
      for (const r of rows) {
        totalCost += Number(r.repair_cost || 0);
        const createdStr = r.created_at ? new Date(r.created_at).toLocaleDateString('ru-RU') : '—';
        const completedStr = r.completed_at ? new Date(r.completed_at).toLocaleDateString('ru-RU') : 'В работе';

        const row = sh.addRow([
          createdStr,
          r.inventory_number,
          r.equipment_name,
          r.room ? `${r.building || ''} ${r.room}`.trim() : '—',
          r.reason || '—',
          r.repair_status,
          completedStr,
          Number(r.repair_cost || 0),
        ]);
        row.eachCell(c => {
          c.border = { top: { style: 'thin' }, left: { style: 'thin' }, bottom: { style: 'thin' }, right: { style: 'thin' } };
        });
      }

      sh.addRow(['', '', '', '', '', '', 'ИТОГО ЗАТРАТ:', totalCost]).font = { bold: true };

      // Индивидуальная ширина колонок (вместо одинаковых 20)
      const widths = [14, 12, 30, 14, 40, 14, 14, 14];
      widths.forEach((w, i) => (sh.getColumn(i + 1).width = w));

      res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
      res.setHeader('Content-Disposition', 'attachment; filename="repairs_report.xlsx"');
      await wb.xlsx.write(res);
      return res.end();
    }

    // ===== PDF (по умолчанию) =====
    const doc = new PDFDocument({ margin: 50 });
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename="repairs_report.pdf"');
    doc.pipe(res);

    doc.registerFont('Roboto', fontPath);
    doc.font('Roboto');

    doc.fontSize(18).text('ОТЧЕТ О ЗАТРАТАХ НА РЕМОНТ', { align: 'center' });
    doc.moveDown();
    doc.fontSize(10).text(formatPeriodLabel(startDate, endDate), { align: 'right' });
    doc.text(`Дата формирования: ${new Date().toLocaleDateString('ru-RU')}`, { align: 'right' });
    doc.moveDown();

    let totalCost = 0;
    if (rows.length === 0) {
      doc.fontSize(11).text('За выбранный период записей о ремонтах не найдено.');
    } else {
      for (const r of rows) {
        const cost = Number(r.repair_cost || 0);
        totalCost += cost;
        const createdStr = r.created_at
          ? new Date(r.created_at).toLocaleDateString('ru-RU')
          : 'дата не указана';

        doc.fontSize(11).text(
          `${createdStr} | ${r.equipment_name} (инв. ${r.inventory_number}) [${r.repair_status}] — ${cost.toLocaleString('ru-RU')} ₽`
        );
        if (r.reason) {
          doc.fontSize(9).fillColor('#555555').text(`Причина: ${r.reason}`);
          doc.fillColor('#000000');
        }
        doc.moveDown(0.5);
      }
    }

    doc.moveDown();
    doc.fontSize(12).text(
      `ИТОГО ЗАТРАТ НА РЕМОНТ: ${totalCost.toLocaleString('ru-RU')} ₽ (${rows.length} записей)`
    );
    doc.end();
  } catch (err) {
    next(err);
  }
});

export default router;