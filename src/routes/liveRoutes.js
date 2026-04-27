const express = require('express');
const { getLive } = require('../controllers/liveController');

const router = express.Router();

// Public student API (as requested): GET /content/live/:teacherId
router.get('/live/:teacherId', getLive);

// Also available under /api/live/:teacherId (same handler)
router.get('/:teacherId', getLive);

module.exports = router;

