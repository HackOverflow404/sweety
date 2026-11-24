CREATE TYPE user_role AS ENUM ('patient', 'doctor');

CREATE TABLE users (
  id            SERIAL PRIMARY KEY,
  name          TEXT NOT NULL CHECK (char_length(name) BETWEEN 1 AND 100),
  email         TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role          user_role NOT NULL DEFAULT 'patient',
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);
