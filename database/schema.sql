-- Run inside an existing qadam database. Never drops an existing table.
CREATE TABLE IF NOT EXISTS destinations (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL UNIQUE CHECK (CHAR_LENGTH(BTRIM(name)) BETWEEN 2 AND 100),
  category VARCHAR(20) NOT NULL CHECK (category IN ('city', 'water', 'mountain', 'canyon')),
  image VARCHAR(255) NOT NULL,
  description TEXT NOT NULL CHECK (CHAR_LENGTH(BTRIM(description)) BETWEEN 10 AND 1000),
  photo_author VARCHAR(200) NOT NULL DEFAULT '',
  photo_license VARCHAR(100) NOT NULL DEFAULT '',
  photo_source TEXT NOT NULL DEFAULT '',
  photo_license_url TEXT NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS trip_requests (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL CHECK (CHAR_LENGTH(BTRIM(name)) BETWEEN 1 AND 100),
  email VARCHAR(254) NOT NULL CHECK (POSITION('@' IN email) > 1),
  travel_date DATE NOT NULL,
  guests INTEGER NOT NULL CHECK (guests BETWEEN 1 AND 10),
  message VARCHAR(300) NOT NULL DEFAULT '',
  created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);
