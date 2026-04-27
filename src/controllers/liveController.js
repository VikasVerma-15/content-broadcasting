const { getLiveContent } = require('../services/liveService');

async function getLive(req, res, next) {
  try {
    const teacherId = Number(req.params.teacherId);
    if (!Number.isFinite(teacherId)) {
      return next(Object.assign(new Error('Invalid teacherId'), { status: 400 }));
    }

    const subject = typeof req.query.subject === 'string' ? req.query.subject.trim() : '';
    const content = await getLiveContent({ teacherId, subject: subject || undefined, now: new Date() });

    if (!content) {
      return res.json({ message: 'No content available' });
    }

    return res.json({ content });
  } catch (e) {
    return next(e);
  }
}

module.exports = { getLive };

