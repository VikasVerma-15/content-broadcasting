const jwt = require('jsonwebtoken');

function requireAuth(req, _res, next) {
  const authHeader = req.headers.authorization || '';
  const [scheme, token] = authHeader.split(' ');
  if (scheme !== 'Bearer' || !token) {
    return next(Object.assign(new Error('Unauthorized'), { status: 401 }));
  }

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.user = { id: payload.sub, role: payload.role, name: payload.name, email: payload.email };
    return next();
  } catch (_e) {
    return next(Object.assign(new Error('Unauthorized'), { status: 401 }));
  }
}

function requireRole(...roles) {
  return (req, _res, next) => {
    if (!req.user) return next(Object.assign(new Error('Unauthorized'), { status: 401 }));
    if (!roles.includes(req.user.role)) return next(Object.assign(new Error('Forbidden'), { status: 403 }));
    return next();
  };
}

module.exports = { requireAuth, requireRole };

