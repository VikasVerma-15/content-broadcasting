const express = require('express');
const { requireAuth, requireRole } = require('../middlewares/auth');
const { allContent, pendingContent, approve, reject } = require('../controllers/principalController');

const router = express.Router();

router.get(
  '/content',
  requireAuth,
  requireRole('principal'),
  allContent
);

router.get(
  '/content/pending',
  requireAuth,
  requireRole('principal'),
  pendingContent
);

router.post(
  '/content/:id/approve',
  requireAuth,
  requireRole('principal'),
  approve
);

router.post(
  '/content/:id/reject',
  requireAuth,
  requireRole('principal'),
  reject
);

module.exports = router;

