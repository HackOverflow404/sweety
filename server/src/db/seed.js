// Creates demo accounts with ~2.5 months of readings. Safe to run repeatedly: demo accounts are
// deleted (with their data) and recreated. Dates are relative to today so the demo never goes stale.
import { SLOT_VALUES, todayInTimeZone } from '@sweety/shared';
import bcrypt from 'bcryptjs';

import config from '../config.js';
import { addDays } from '../lib/dateRanges.js';
import { insertMissedReadingReminders } from '../modules/reminders/reminders.repository.js';
import { pool, withTransaction } from './pool.js';

const DEMO_PASSWORD = 'Demo@1234';
// The seed runs on the machine whose browser will view the demo, so "today" is that machine's
// today (override with TZ=...). Using APP_TIMEZONE here could create readings dated tomorrow.
const SEED_TIME_ZONE = Intl.DateTimeFormat().resolvedOptions().timeZone;
const HISTORY_DAYS = 75;

const DEMO_USERS = [
  { key: 'asha', name: 'Asha Verma', email: 'demo@sweety.app', role: 'patient' },
  { key: 'ravi', name: 'Ravi Kumar', email: 'ravi@sweety.app', role: 'patient' },
  { key: 'doctor', name: 'Dr. Anjali Mehta', email: 'doctor@sweety.app', role: 'doctor' },
];

// Rough, believable ranges for a type 2 patient: [min, max] per slot.
const SLOT_RANGES = {
  morning_fasting: [92, 145],
  after_breakfast: [135, 205],
  after_lunch: [128, 195],
  after_dinner: [140, 215],
};

// Small seeded PRNG (mulberry32) so every run produces the same data.
function createRandom(seed) {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function generateReadings({ today, days, skipChance, seed }) {
  const random = createRandom(seed);
  const between = (min, max) => Math.round(min + random() * (max - min));
  const readings = [];

  for (let offset = days; offset >= 0; offset -= 1) {
    const date = addDays(today, -offset);
    // Today only has the morning readings so far.
    const slots = offset === 0 ? SLOT_VALUES.slice(0, 2) : SLOT_VALUES;

    for (const slot of slots) {
      if (random() < skipChance) continue;

      const [min, max] = SLOT_RANGES[slot];
      let value = between(min, max);
      const roll = random();
      if (roll < 0.05)
        value = between(240, 320); // the odd spike
      else if (roll < 0.07) value = between(58, 69); // and the odd low

      readings.push({ date, slot, value });
    }
  }
  return readings;
}

async function insertUser(client, { name, email, role }, passwordHash) {
  const { rows } = await client.query(
    `INSERT INTO users (name, email, password_hash, role, created_at)
     VALUES ($1, $2, $3, $4, now() - interval '120 days')
     RETURNING id`,
    [name, email, passwordHash, role],
  );
  return rows[0].id;
}

async function insertReadings(client, userId, readings) {
  await client.query(
    `INSERT INTO readings (user_id, reading_date, slot, value_mgdl)
     SELECT $1, d, s::reading_slot, v
     FROM unnest($2::date[], $3::text[], $4::int[]) AS t(d, s, v)`,
    [
      userId,
      readings.map((r) => r.date),
      readings.map((r) => r.slot),
      readings.map((r) => r.value),
    ],
  );
}

async function seed() {
  const today = todayInTimeZone(SEED_TIME_ZONE);
  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, config.bcryptRounds);

  const counts = await withTransaction(async (client) => {
    await client.query('DELETE FROM users WHERE email = ANY($1)', [DEMO_USERS.map((u) => u.email)]);

    const ids = {};
    for (const user of DEMO_USERS) {
      ids[user.key] = await insertUser(client, user, passwordHash);
    }

    const ashaReadings = generateReadings({
      today,
      days: HISTORY_DAYS,
      skipChance: 0.08,
      seed: 42,
    });
    const raviReadings = generateReadings({ today, days: 40, skipChance: 0.3, seed: 7 });
    await insertReadings(client, ids.asha, ashaReadings);
    await insertReadings(client, ids.ravi, raviReadings);

    await client.query(
      'INSERT INTO doctor_patients (doctor_id, patient_id) VALUES ($1, $2), ($1, $3)',
      [ids.doctor, ids.asha, ids.ravi],
    );

    return { asha: ashaReadings.length, ravi: raviReadings.length };
  });

  // Backfill a week of reminder logs so the "missed readings" notice has something to show.
  for (let offset = 7; offset >= 1; offset -= 1) {
    await insertMissedReadingReminders(addDays(today, -offset), SEED_TIME_ZONE);
  }

  console.log(
    `Seeded ${counts.asha} readings for Asha and ${counts.ravi} for Ravi (up to ${today}).`,
  );
  console.log('Log in with:');
  for (const user of DEMO_USERS) {
    console.log(`  ${user.role.padEnd(8)} ${user.email} / ${DEMO_PASSWORD}`);
  }
}

try {
  await seed();
} catch (err) {
  console.error('Seeding failed:', err.message);
  process.exitCode = 1;
} finally {
  await pool.end();
}
