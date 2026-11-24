-- Enum order is the order of the day, so ORDER BY slot sorts readings naturally.
CREATE TYPE reading_slot AS ENUM (
  'morning_fasting',
  'after_breakfast',
  'after_lunch',
  'after_dinner'
);

CREATE TABLE readings (
  id           SERIAL PRIMARY KEY,
  user_id      INT NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  reading_date DATE NOT NULL,
  slot         reading_slot NOT NULL,
  value_mgdl   INT NOT NULL CHECK (value_mgdl BETWEEN 40 AND 600),
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  -- One reading per slot per day. With four slots this also caps a day at four readings.
  -- The index behind this constraint also serves lookups by (user_id, reading_date).
  CONSTRAINT readings_one_per_slot UNIQUE (user_id, reading_date, slot)
);
