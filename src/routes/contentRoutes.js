const express = require('express');
const { requireAuth, requireRole } = require('../middlewares/auth');
const { upload } = require('../middlewares/upload');
const { uploadContent, myContent } = require('../controllers/contentController');

const router = express.Router();

// Teacher: upload content (multipart/form-data)
router.post(
  '/',
  requireAuth,
  requireRole('teacher'),
  // Accept a single file even if the client uses a slightly different field name
  upload.any(),
  uploadContent
);

// Teacher: view own uploads + status
router.get(
  '/mine',
  requireAuth,
  requireRole('teacher'),
  myContent
);

module.exports = router;

