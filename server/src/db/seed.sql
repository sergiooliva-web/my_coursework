INSERT INTO rooms (number, building, floor)
VALUES
  ('305', 'Главный корпус', 3),
  ('А-214', 'Корпус А', 2),
  ('410', 'Главный корпус', 4)
ON CONFLICT DO NOTHING;

INSERT INTO responsible_persons (full_name, position, phone, email)
VALUES
  ('Иванов И.И.', 'Инженер-программист', '+7 (812) 555-01-01', 'ivanov@university.ru'),
  ('Петров П.П.', 'Заведующий лабораторией', '+7 (812) 555-01-02', 'petrov@university.ru'),
  ('Сидорова А.А.', 'Бухгалтер по учёту ОС', '+7 (812) 555-01-03', 'sidorova@university.ru')
ON CONFLICT DO NOTHING;

INSERT INTO equipment (
  inventory_number, name, category, room_id, responsible_person_id, status, cost, purchase_date
)
VALUES
  ('INV-1001', 'ПК Dell OptiPlex 7010', 'Системный блок', 1, 1, 'Исправна', 65000.00, '2024-09-01'),
  ('INV-1002', 'Монитор Lenovo ThinkVision 24"', 'Монитор', 1, 1, 'Исправна', 22000.00, '2024-09-01'),
  ('INV-1003', 'Проектор Epson EB-E01', 'Проектор', 2, 2, 'В ремонте', 48000.00, '2023-11-15')
ON CONFLICT (inventory_number) DO NOTHING;

INSERT INTO repairs (equipment_id, reason, status, cost, created_at, completed_at)
VALUES
  (3, 'Замена лампы и чистка системы охлаждения', 'В ремонте', 8500.00, '2026-11-10', NULL)
ON CONFLICT DO NOTHING;

INSERT INTO users (login, password, full_name, role)
VALUES
  ('admin', 'admin', 'Иванов И.И.', 'ADMIN'),
  ('operator', 'operator', 'Петров П.П.', 'OPERATOR'),
  ('accountant', 'accountant', 'Сидорова А.А.', 'ACCOUNTANT')
ON CONFLICT (login) DO NOTHING;