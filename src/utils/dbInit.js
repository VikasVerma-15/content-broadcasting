require('dotenv').config();

const fs = require('fs');
const path = require('path');
const { getPool } = require('../config/db');

async function main() {
  const schemaPath = path.resolve(__dirname, '..', 'config', 'schema.sql');
  const sql = fs.readFileSync(schemaPath, 'utf8');

  const pool = getPool();
  await pool.query(sql);
  // eslint-disable-next-line no-console
  console.log('Database schema ensured.');
  await pool.end();
}

main().catch((e) => {
  // eslint-disable-next-line no-console
  console.error(e);
  process.exit(1);
});

