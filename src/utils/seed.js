require('dotenv').config();

const bcrypt = require('bcrypt');
const { getPool } = require('../config/db');

async function upsertUser(client, { name, email, password, role }) {
  const hash = await bcrypt.hash(password, 10);
  const res = await client.query(
    `INSERT INTO users(name, email, password_hash, role)
     VALUES ($1,$2,$3,$4)
     ON CONFLICT (email) DO UPDATE
       SET name = EXCLUDED.name,
           password_hash = EXCLUDED.password_hash,
           role = EXCLUDED.role
     RETURNING id, name, email, role`,
    [name, email, hash, role]
  );
  return res.rows[0];
}

async function main() {
  const pool = getPool();
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const teacher = await upsertUser(client, {
      name: 'Teacher One',
      email: 'teacher@cbs.local',
      password: 'Password123!',
      role: 'teacher'
    });

    const principal = await upsertUser(client, {
      name: 'Principal One',
      email: 'principal@cbs.local',
      password: 'Password123!',
      role: 'principal'
    });

    const student = await upsertUser(client, {
      name: 'Student One',
      email: 'student@cbs.local',
      password: 'Password123!',
      role: 'student'
    });

    await client.query('COMMIT');
    // eslint-disable-next-line no-console
    console.log('Seeded users:', { teacher, principal, student });
  } catch (e) {
    await client.query('ROLLBACK');
    throw e;
  } finally {
    client.release();
    await pool.end();
  }
}

main().catch((e) => {
  // eslint-disable-next-line no-console
  console.error(e);
  process.exit(1);
});

