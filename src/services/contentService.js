const { getPool, query } = require('../config/db');

async function createContentWithSchedule({
  title,
  subject,
  description,
  filePath,
  uploadedBy,
  startTime,
  endTime,
  rotationDurationMinutes
}) {
  const pool = getPool();
  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    const contentRes = await client.query(
      `INSERT INTO content
        (title, subject, description, file_path, uploaded_by, start_time, end_time, rotation_duration_minutes)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
       RETURNING id, title, subject, description, file_path, status, rejection_reason, uploaded_by, approved_by, start_time, end_time, rotation_duration_minutes, created_at, updated_at`,
      [title, subject, description || null, filePath, uploadedBy, startTime, endTime, rotationDurationMinutes]
    );
    const content = contentRes.rows[0];

    const orderRes = await client.query(
      'SELECT COALESCE(MAX(rotation_order), 0) AS max_order FROM content_schedule WHERE subject = $1',
      [subject]
    );
    const nextOrder = Number(orderRes.rows[0]?.max_order || 0) + 1;

    await client.query(
      `INSERT INTO content_schedule(content_id, subject, rotation_order, duration_minutes)
       VALUES ($1,$2,$3,$4)`,
      [content.id, subject, nextOrder, rotationDurationMinutes]
    );

    await client.query('COMMIT');
    return content;
  } catch (e) {
    await client.query('ROLLBACK');
    throw e;
  } finally {
    client.release();
  }
}

async function listMine(uploadedBy) {
  const { rows } = await query(
    `SELECT id, title, subject, description, file_path, status, rejection_reason,
            uploaded_by, approved_by, start_time, end_time, rotation_duration_minutes,
            created_at, updated_at
     FROM content
     WHERE uploaded_by = $1
     ORDER BY created_at DESC`,
    [uploadedBy]
  );
  return rows;
}

async function listAll() {
  const { rows } = await query(
    `SELECT id, title, subject, description, file_path, status, rejection_reason,
            uploaded_by, approved_by, start_time, end_time, rotation_duration_minutes,
            created_at, updated_at
     FROM content
     ORDER BY created_at DESC`,
    []
  );
  return rows;
}

async function listPending() {
  const { rows } = await query(
    `SELECT id, title, subject, description, file_path, status, rejection_reason,
            uploaded_by, approved_by, start_time, end_time, rotation_duration_minutes,
            created_at, updated_at
     FROM content
     WHERE status = 'pending'
     ORDER BY created_at ASC`,
    []
  );
  return rows;
}

async function approveContent({ contentId, principalId }) {
  const { rows } = await query(
    `UPDATE content
     SET status = 'approved',
         rejection_reason = NULL,
         approved_by = $2,
         updated_at = now()
     WHERE id = $1 AND status = 'pending'
     RETURNING id, title, subject, description, file_path, status, rejection_reason,
               uploaded_by, approved_by, start_time, end_time, rotation_duration_minutes,
               created_at, updated_at`,
    [contentId, principalId]
  );
  return rows[0] || null;
}

async function rejectContent({ contentId, principalId, reason }) {
  const { rows } = await query(
    `UPDATE content
     SET status = 'rejected',
         rejection_reason = $3,
         approved_by = $2,
         updated_at = now()
     WHERE id = $1 AND status = 'pending'
     RETURNING id, title, subject, description, file_path, status, rejection_reason,
               uploaded_by, approved_by, start_time, end_time, rotation_duration_minutes,
               created_at, updated_at`,
    [contentId, principalId, reason]
  );
  return rows[0] || null;
}

module.exports = {
  createContentWithSchedule,
  listMine,
  listAll,
  listPending,
  approveContent,
  rejectContent
};

