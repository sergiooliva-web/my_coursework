-- Схема базы данных для системы «УКТВУ-аудиторий» (PostgreSQL)

CREATE TABLE IF NOT EXISTS rooms (
  id SERIAL PRIMARY KEY,
  number VARCHAR(50) NOT NULL,
  building VARCHAR(120) NOT NULL,
  floor INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS responsible_persons (
  id SERIAL PRIMARY KEY,
  full_name VARCHAR(150) NOT NULL,
  position VARCHAR(150) NOT NULL,
  phone VARCHAR(50) NOT NULL DEFAULT '',
  email VARCHAR(150) NOT NULL DEFAULT ''
);

CREATE TABLE IF NOT EXISTS equipment (
  id SERIAL PRIMARY KEY,
  inventory_number VARCHAR(80) NOT NULL UNIQUE,
  name VARCHAR(200) NOT NULL,
  category VARCHAR(100) NOT NULL,
  room_id INTEGER REFERENCES rooms(id) ON DELETE SET NULL,
  responsible_person_id INTEGER REFERENCES responsible_persons(id) ON DELETE SET NULL,
  status VARCHAR(60) NOT NULL DEFAULT 'Исправна',
  cost NUMERIC(12, 2) NOT NULL DEFAULT 0,
  purchase_date DATE
);

CREATE TABLE IF NOT EXISTS repairs (
  id SERIAL PRIMARY KEY,
  equipment_id INTEGER NOT NULL REFERENCES equipment(id) ON DELETE CASCADE,
  reason TEXT NOT NULL,
  status VARCHAR(60) NOT NULL DEFAULT 'В ремонте',
  cost NUMERIC(12, 2) NOT NULL DEFAULT 0,
  created_at DATE NOT NULL DEFAULT CURRENT_DATE,
  completed_at DATE
);

CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  login VARCHAR(80) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  full_name VARCHAR(150) NOT NULL,
  role VARCHAR(40) NOT NULL CHECK (role IN ('ADMIN', 'OPERATOR', 'ACCOUNTANT'))
);

-- Индексы для ускорения выборок и соединений по внешним ключам
CREATE INDEX IF NOT EXISTS idx_equipment_room_id ON equipment(room_id);
CREATE INDEX IF NOT EXISTS idx_equipment_responsible_id ON equipment(responsible_person_id);
CREATE INDEX IF NOT EXISTS idx_repairs_equipment_id ON repairs(equipment_id);
