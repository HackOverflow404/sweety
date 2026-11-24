CREATE TABLE reminder_logs (
  id             SERIAL PRIMARY KEY,
  user_id        INT NOT NULL REFERENCES users (id) ON DELETE CASCADE,
  reminder_date  DATE NOT NULL,
  readings_count INT NOT NULL,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
  -- Lets the job be retried without logging the same reminder twice.
  CONSTRAINT reminder_logs_once_per_day UNIQUE (user_id, reminder_date)
);
