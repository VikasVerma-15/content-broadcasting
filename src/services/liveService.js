const { query } = require('../config/db');

function pickByRotation(items, nowMs) {
  const durationsSec = items.map((i) => Math.max(1, Number(i.duration_minutes)) * 60);
  const total = durationsSec.reduce((a, b) => a + b, 0);
  if (total <= 0) return items[0];

  const nowSec = Math.floor(nowMs / 1000);
  const offset = nowSec % total;

  let acc = 0;
  for (let idx = 0; idx < items.length; idx += 1) {
    acc += durationsSec[idx];
    if (offset < acc) return items[idx];
  }
  return items[items.length - 1];
}

async function getLiveContent({ teacherId, subject, now = new Date() }) {
  const nowIso = now.toISOString();

  const params = [teacherId, nowIso];
  const subjectFilter = subject ? 'AND c.subject = $3' : '';
  if (subject) params.push(subject);

  const { rows } = await query(
    `
    SELECT
      c.id,
      c.title,
      c.subject,
      c.description,
      c.file_path,
      c.start_time,
      c.end_time,
      c.uploaded_by,
      cs.rotation_order,
      cs.duration_minutes
    FROM content c
    JOIN content_schedule cs ON cs.content_id = c.id
    WHERE c.uploaded_by = $1
      AND c.status = 'approved'
      AND c.start_time <= $2
      AND c.end_time >= $2
      ${subjectFilter}
    ORDER BY c.subject ASC, cs.rotation_order ASC
    `,
    params
  );

  if (!rows.length) return null;

  // If subject is provided, rows is already that subject.
  // Otherwise rotate across all currently-eligible items, still respecting per-subject order.
  const picked = pickByRotation(rows, now.getTime());

  return {
    id: picked.id,
    title: picked.title,
    subject: picked.subject,
    description: picked.description,
    file_path: picked.file_path,
    start_time: picked.start_time,
    end_time: picked.end_time,
    uploaded_by: picked.uploaded_by
  };
}

module.exports = { getLiveContent };

