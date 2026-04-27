const { z } = require('zod');
const { createContentWithSchedule, listMine } = require('../services/contentService');

const uploadFieldsSchema = z.object({
  title: z.string({ required_error: 'title is required' }).trim().min(1, 'title is required'),
  subject: z.string({ required_error: 'subject is required' }).trim().min(1, 'subject is required'),
  description: z.string().optional(),
  start_time: z.string({ required_error: 'start_time is required' }).trim().min(1, 'start_time is required'),
  end_time: z.string({ required_error: 'end_time is required' }).trim().min(1, 'end_time is required'),
  rotation_duration_minutes: z
    .union([z.string(), z.number()])
    .transform((v) => String(v))
    .refine((v) => v.trim().length > 0, { message: 'rotation_duration_minutes is required' })
});

function parseISODate(value, fieldName) {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) {
    throw Object.assign(new Error(`${fieldName} must be a valid datetime`), { status: 400 });
  }
  return d.toISOString();
}

async function uploadContent(req, res, next) {
  try {
    const file = req.file || (Array.isArray(req.files) ? req.files[0] : null);
    if (!file) return next(Object.assign(new Error('File is required'), { status: 400 }));

    const parsed = uploadFieldsSchema.safeParse(req.body);
    if (!parsed.success) {
      const message = parsed.error.issues.map((i) => i.message).join(', ');
      return next(Object.assign(new Error(message), { status: 400 }));
    }

    const { title, subject, description, start_time, end_time, rotation_duration_minutes } = parsed.data;
    const startTime = parseISODate(start_time, 'start_time');
    const endTime = parseISODate(end_time, 'end_time');
    if (new Date(endTime) <= new Date(startTime)) {
      return next(Object.assign(new Error('end_time must be after start_time'), { status: 400 }));
    }

    const duration = Number(rotation_duration_minutes);
    if (!Number.isFinite(duration) || duration <= 0) {
      return next(Object.assign(new Error('rotation_duration_minutes must be a positive number'), { status: 400 }));
    }

    const content = await createContentWithSchedule({
      title,
      subject,
      description,
      filePath: `/uploads/${file.filename}`,
      uploadedBy: req.user.id,
      startTime,
      endTime,
      rotationDurationMinutes: Math.floor(duration)
    });

    return res.status(201).json({ content });
  } catch (e) {
    return next(e);
  }
}

async function myContent(req, res, next) {
  try {
    const items = await listMine(req.user.id);
    return res.json({ items });
  } catch (e) {
    return next(e);
  }
}

module.exports = { uploadContent, myContent };

