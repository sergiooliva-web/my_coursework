process.env.NODE_ENV = 'test';

import { describe, it, after } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import jwt from 'jsonwebtoken';
import { app } from '../src/index.js';
import { pool } from '../src/db/pool.js';

const JWT_SECRET = process.env.JWT_SECRET || 'uktvu_super_secret_key_2026';

const adminToken = jwt.sign(
  { id: 1, login: 'admin_test', fullName: 'Тестовый Админ', role: 'ADMIN' },
  JWT_SECRET,
  { expiresIn: '1h' }
);

const operatorToken = jwt.sign(
  { id: 2, login: 'operator_test', fullName: 'Тестовый Оператор', role: 'OPERATOR' },
  JWT_SECRET,
  { expiresIn: '1h' }
);

const accountantToken = jwt.sign(
  { id: 3, login: 'accountant_test', fullName: 'Тестовый Бухгалтер', role: 'ACCOUNTANT' },
  JWT_SECRET,
  { expiresIn: '1h' }
);

const TEST_INV_NUMBER = `TEST-INV-${Date.now()}`;
let createdEquipmentId = null;
let createdRepairId = null;

describe('REST API v1 (/api/v1) — интеграционные тесты', () => {
  it('GET /api-docs/ — Swagger UI доступен (200)', async () => {
    const res = await request(app).get('/api-docs/');
    assert.equal(res.status, 200);
    assert.match(res.headers['content-type'], /text\/html/);
    assert.match(res.text, /swagger-ui/);
  });

  it('GET /docs/ — Swagger UI доступен по короткому адресу (200)', async () => {
    const res = await request(app).get('/docs/');
    assert.equal(res.status, 200);
    assert.match(res.headers['content-type'], /text\/html/);
    assert.match(res.text, /swagger-ui/);
  });

  // 1. Проверка доступности сервиса
  it('1. GET /api/v1/health — возвращает статус ok (200)', async () => {
    const res = await request(app).get('/api/v1/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.status, 'ok');
    assert.equal(res.body.version, 'v1');
  });

  // 2. Ошибка валидации при логине (422)
  it('2. POST /api/v1/auth/login — пустые данные возвращают 422 Problem Details', async () => {
    const res = await request(app).post('/api/v1/auth/login').send({});
    assert.equal(res.status, 422);
    assert.match(res.headers['content-type'], /application\/problem\+json/);
    assert.equal(res.body.status, 422);
    assert.ok(res.body.detail);
  });

  // 3. Неверные учётные данные при логине (401)
  it('3. POST /api/v1/auth/login — неверный пароль возвращает 401', async () => {
    const res = await request(app)
      .post('/api/v1/auth/login')
      .send({ login: 'non_existent_user_xyz', password: 'wrong_password' });
    assert.equal(res.status, 401);
    assert.match(res.headers['content-type'], /application\/problem\+json/);
  });

  // 4. Запрос без токена (401)
  it('4. GET /api/v1/equipment — запрос без заголовка Authorization возвращает 401', async () => {
    const res = await request(app).get('/api/v1/equipment');
    assert.equal(res.status, 401);
    assert.match(res.headers['content-type'], /application\/problem\+json/);
  });

  // 5. Недостаточно прав у роли ACCOUNTANT (403)
  it('5. POST /api/v1/equipment — роль ACCOUNTANT получает 403 Forbidden', async () => {
    const res = await request(app)
      .post('/api/v1/equipment')
      .set('Authorization', `Bearer ${accountantToken}`)
      .send({
        inventory_number: TEST_INV_NUMBER,
        name: 'Тестовый ноутбук',
        category: 'Ноутбук',
        cost: 50000,
      });
    assert.equal(res.status, 403);
    assert.match(res.headers['content-type'], /application\/problem\+json/);
  });

  // 6. Ошибка валидации при создании техники (422)
  it('6. POST /api/v1/equipment — неполные или некорректные данные возвращают 422', async () => {
    const res = await request(app)
      .post('/api/v1/equipment')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ inventory_number: '', name: 'Без номера', cost: -100 });
    assert.equal(res.status, 422);
    assert.match(res.headers['content-type'], /application\/problem\+json/);
  });

  // 7. Успешное создание техники от ADMIN (201 + Location)
  it('7. POST /api/v1/equipment — успешное создание возвращает 201 и заголовок Location', async () => {
    const res = await request(app)
      .post('/api/v1/equipment')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        inventory_number: TEST_INV_NUMBER,
        name: 'Тестовый системный блок',
        category: 'Компьютер',
        status: 'Исправна',
        cost: 65000,
      });
    assert.equal(res.status, 201);
    assert.ok(res.body.id);
    assert.equal(res.headers.location, `/api/v1/equipment/${res.body.id}`);
    createdEquipmentId = res.body.id;
  });

  // 8. Конфликт при дублировании уникального инвентарного номера (409)
  it('8. POST /api/v1/equipment — дубликат inventory_number возвращает 409 Conflict', async () => {
    const res = await request(app)
      .post('/api/v1/equipment')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        inventory_number: TEST_INV_NUMBER,
        name: 'Дубликат техники',
        category: 'Компьютер',
        cost: 30000,
      });
    assert.equal(res.status, 409);
    assert.match(res.headers['content-type'], /application\/problem\+json/);
  });

  // 9. Получение списка техники с пагинацией, фильтрацией и сортировкой (200)
  it('9. GET /api/v1/equipment — поддерживает пагинацию, поиск и сортировку (200)', async () => {
    const res = await request(app)
      .get('/api/v1/equipment')
      .query({ page: 1, limit: 5, search: TEST_INV_NUMBER, sortBy: 'cost', order: 'desc' })
      .set('Authorization', `Bearer ${accountantToken}`);

    assert.equal(res.status, 200);
    assert.ok(Array.isArray(res.body.items));
    assert.equal(res.body.items.length, 1);
    assert.equal(res.body.items[0].inventory_number, TEST_INV_NUMBER);
    assert.equal(res.body.pagination.total, 1);
  });

  // 10. Вложенный ресурс: создание заявки на ремонт (201 + Location)
  it('10. POST /api/v1/equipment/:id/repairs — OPERATOR создаёт заявку на ремонт (201)', async () => {
    const res = await request(app)
      .post(`/api/v1/equipment/${createdEquipmentId}/repairs`)
      .set('Authorization', `Bearer ${operatorToken}`)
      .send({
        reason: 'Замена термопасты и чистка',
        status: 'В ремонте',
        cost: 1500,
      });

    assert.equal(res.status, 201);
    assert.equal(res.body.equipment_id, createdEquipmentId);
    assert.equal(res.headers.location,  `/api/v1/equipment/${createdEquipmentId}/repairs/${res.body.id}`);
    createdRepairId = res.body.id;
  });

  // 11. Чтение вложенного списка ремонтов техники (200)
  it('11. GET /api/v1/equipment/:id/repairs — возвращает историю ремонтов техники (200)', async () => {
    const res = await request(app)
      .get(`/api/v1/equipment/${createdEquipmentId}/repairs`)
      .set('Authorization', `Bearer ${accountantToken}`);

    assert.equal(res.status, 200);
    assert.ok(Array.isArray(res.body));
    assert.equal(res.body.length, 1);
    assert.equal(res.body[0].id, createdRepairId);
  });

  // 12. Запрет списания техники для OPERATOR (403)
  it('12. PATCH /api/v1/equipment/:id/status — OPERATOR не может списать технику (403)', async () => {
    const res = await request(app)
      .patch(`/api/v1/equipment/${createdEquipmentId}/status`)
      .set('Authorization', `Bearer ${operatorToken}`)
      .send({ status: 'Списана' });

    assert.equal(res.status, 403);
    assert.match(res.headers['content-type'], /application\/problem\+json/);
  });

  // 13. Запрос несуществующего ресурса (404)
  it('13. GET /api/v1/equipment/99999999 — несуществующий ID возвращает 404 Not Found', async () => {
    const res = await request(app)
      .get('/api/v1/equipment/99999999')
      .set('Authorization', `Bearer ${adminToken}`);

    assert.equal(res.status, 404);
    assert.match(res.headers['content-type'], /application\/problem\+json/);
  });

  // 14. Удаление тестовой записи техники (204 No Content)
  it('14. DELETE /api/v1/equipment/:id — ADMIN удаляет запись и получает 204 без тела', async () => {
    const res = await request(app)
      .delete(`/api/v1/equipment/${createdEquipmentId}`)
      .set('Authorization', `Bearer ${adminToken}`);

    assert.equal(res.status, 204);
    assert.equal(res.text, '');
    createdEquipmentId = null;
  });
});

after(async () => {
  if (createdEquipmentId) {
    await pool.query('DELETE FROM equipment WHERE id = $1', [createdEquipmentId]);
  }
  await pool.end();
});
