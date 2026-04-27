const fs = require('fs');
const path = require('path');
const multer = require('multer');

const allowedMime = new Set(['image/jpeg', 'image/png', 'image/gif']);

function ensureDir(dirPath) {
  fs.mkdirSync(dirPath, { recursive: true });
}

function getUploadRoot() {
  const root = process.env.UPLOAD_DIR || 'uploads';
  const abs = path.resolve(root);
  ensureDir(abs);
  return abs;
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => {
    try {
      cb(null, getUploadRoot());
    } catch (e) {
      cb(e);
    }
  },
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname || '').toLowerCase();
    const safeExt = ext && ext.length <= 10 ? ext : '';
    const name = `${Date.now()}-${Math.random().toString(16).slice(2)}${safeExt}`;
    cb(null, name);
  }
});

function fileFilter(_req, file, cb) {
  if (!allowedMime.has(file.mimetype)) {
    return cb(Object.assign(new Error('Only JPG, PNG, GIF files are allowed'), { status: 400 }));
  }
  return cb(null, true);
}

function getMaxBytes() {
  const mb = Number(process.env.MAX_UPLOAD_MB || 10);
  return Math.max(1, mb) * 1024 * 1024;
}

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: getMaxBytes(), files: 1 }
});

module.exports = { upload };

