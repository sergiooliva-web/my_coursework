import { Router } from 'express';
import ExcelJS from 'exceljs';
import PDFDocument from 'pdfkit';
import path from 'path';
import { fileURLToPath } from 'url';
import { pool } from '../db/pool.js';

const router = Router();
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const fontPath = path.join(__dirname, '../assets/fonts/Roboto-Regular.ttf');

// ===== XLSX: Инвентаризационная ведомость =====
router.get('/inventory', async (req, res, next) => {
  try {
    const { building } = req.query;
    let query = `
      SELECT e.inventory_number, e.name, e.category, e.status, e.cost,
             r.number AS room, r.building, p.full_name AS responsible
      FROM equipment e
      LEFT JOIN rooms r ON r.id = e.room_id
      LEFT JOIN responsible_persons p ON p.id = e.responsible_person_id
    `;
    const params = [];
    if (building) { params.push(building); query += ` WHERE r.building = $1`; }
    query += ` ORDER BY r.building, r.number, e.name`;

    const { rows } = await pool.query(query, params);

    const wb = new ExcelJS.Workbook();
    const sh = wb.addWorksheet('Инвентаризация');

    sh.mergeCells('A1:H1');
    sh.getCell('A1').value = 'ИНВЕНТАРИЗАЦИОННАЯ ВЕДОМОСТЬ';
    sh.getCell('A1').font = { size: 14, bold: true };
    sh.getCell('A1').alignment = { horizontal: 'center' };

    sh.mergeCells('A2:H2');
    sh.getCell('A2').value = `Дата формирования: ${new Date().toLocaleDateString('ru-RU')}`;
    sh.getCell('A2').alignment = { horizontal: 'right' };

    const header = sh.addRow(['Инв. №', 'Наименование', 'Категория', 'Статус', 'Стоимость, ₽', 'Аудитория', 'Корпус', 'Ответственный']);
    header.font = { bold: true };
    header.eachCell(c => {
      c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFD9D9D9' } };
      c.border = { top: {style:'thin'}, left: {style:'thin'}, bottom: {style:'thin'}, right: {style:'thin'} };
    });

    let total = 0;
    for (const r of rows) {
      total += Number(r.cost);
      const row = sh.addRow([r.inventory_number, r.name, r.category, r.status, Number(r.cost), r.room, r.building, r.responsible]);
      row.eachCell(c => {
        c.border = { top: {style:'thin'}, left: {style:'thin'}, bottom: {style:'thin'}, right: {style:'thin'} };
      });
    }
    sh.addRow(['', '', '', 'ИТОГО:', total, '', '', '']).font = { bold: true };
    sh.columns.forEach(c => c.width = 20);

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', 'attachment; filename="inventory.xlsx"');
    await wb.xlsx.write(res);
    res.end();
  } catch (err) { next(err); }
});

// ===== PDF: Сводный отчет по корпусам =====
router.get('/report', async (req, res, next) => {
  try {
    const { rows } = await pool.query(`
      SELECT r.building, COUNT(e.id) AS count, COALESCE(SUM(e.cost), 0) AS total_cost
      FROM equipment e
      LEFT JOIN rooms r ON r.id = e.room_id
      GROUP BY r.building
      ORDER BY r.building
    `);

    const doc = new PDFDocument({ margin: 50 });
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename="report.pdf"');
    doc.pipe(res);

    doc.registerFont('Roboto', fontPath);
    doc.font('Roboto');

    doc.fontSize(18).text('ОТЧЕТ ПО ПАРКУ ТЕХНИКИ', { align: 'center' });
    doc.moveDown();
    doc.fontSize(10).text(`Дата формирования: ${new Date().toLocaleDateString('ru-RU')}`, { align: 'right' });
    doc.moveDown();
    doc.fontSize(12).text('Сводка по корпусам:', { underline: true });
    doc.moveDown();

    let count = 0, sum = 0;
    for (const r of rows) {
      count += Number(r.count);
      sum += Number(r.total_cost);
      doc.fontSize(11).text(`Корпус ${r.building || 'не указан'}: ${r.count} ед., стоимость — ${Number(r.total_cost).toLocaleString('ru-RU')} ₽`);
    }
    doc.moveDown();
    doc.fontSize(12).text(`ИТОГО: ${count} ед. на сумму ${sum.toLocaleString('ru-RU')} ₽`, { bold: true });
    doc.end();
  } catch (err) { next(err); }
});

export default router;