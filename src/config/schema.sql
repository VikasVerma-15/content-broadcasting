-- Users and roles
CREATE TABLE IF NOT EXISTS users (
  id BIGSERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('teacher', 'principal', 'student')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Content uploaded by teacher and moderated by principal
CREATE TABLE IF NOT EXISTS content (
  id BIGSERIAL PRIMARY KEY,
  title TEXT NOT NULL,
  subject TEXT NOT NULL,
  description TEXT,
  file_path TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  rejection_reason TEXT,
  uploaded_by BIGINT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
  approved_by BIGINT REFERENCES users(id) ON DELETE SET NULL,
  start_time TIMESTAMPTZ NOT NULL,
  end_time TIMESTAMPTZ NOT NULL,
  rotation_duration_minutes INTEGER NOT NULL CHECK (rotation_duration_minutes > 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_content_subject_status ON content(subject, status);
CREATE INDEX IF NOT EXISTS idx_content_time_window ON content(start_time, end_time);

-- Rotation schedule per subject (order + duration)
CREATE TABLE IF NOT EXISTS content_schedule (
  id BIGSERIAL PRIMARY KEY,
  content_id BIGINT NOT NULL UNIQUE REFERENCES content(id) ON DELETE CASCADE,
  subject TEXT NOT NULL,
  rotation_order INTEGER NOT NULL,
  duration_minutes INTEGER NOT NULL CHECK (duration_minutes > 0),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(subject, rotation_order)
);

CREATE INDEX IF NOT EXISTS idx_schedule_subject_order ON content_schedule(subject, rotation_order);

