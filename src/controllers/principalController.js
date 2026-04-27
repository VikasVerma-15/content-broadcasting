const { listAll, listPending, approveContent, rejectContent } = require('../services/contentService');

async function allContent(_req, res, next) {
  try {
    const items = await listAll();
    return res.json({ items });
  } catch (e) {
    return next(e);
  }
}

async function pendingContent(_req, res, next) {
  try {
    const items = await listPending();
    return res.json({ items });
  } catch (e) {
    return next(e);
  }
}

async function approve(req, res, next) {
  try {
    const contentId = Number(req.params.id);
    if (!Number.isFinite(contentId)) return next(Object.assign(new Error('Invalid content id'), { status: 400 }));

    const updated = await approveContent({ contentId, principalId: req.user.id });
    if (!updated) return next(Object.assign(new Error('Content not found or not pending'), { status: 404 }));
    return res.json({ content: updated });
  } catch (e) {
    return next(e);
  }
}

async function reject(req, res, next) {
  try {
    const contentId = Number(req.params.id);
    if (!Number.isFinite(contentId)) return next(Object.assign(new Error('Invalid content id'), { status: 400 }));
    const reason = (req.body?.reason || '').trim();
    if (!reason) return next(Object.assign(new Error('Rejection reason is required'), { status: 400 }));

    const updated = await rejectContent({ contentId, principalId: req.user.id, reason });
    if (!updated) return next(Object.assign(new Error('Content not found or not pending'), { status: 404 }));
    return res.json({ content: updated });
  } catch (e) {
    return next(e);
  }
}

module.exports = { allContent, pendingContent, approve, reject };

