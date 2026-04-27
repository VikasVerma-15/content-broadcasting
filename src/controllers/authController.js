const jwt = require('jsonwebtoken');
const { findByEmail, createUser, verifyPassword } = require('../services/userService');

function signToken(user) {
  const expiresIn = process.env.JWT_EXPIRES_IN || '1d';
  return jwt.sign(
    { role: user.role, name: user.name, email: user.email },
    process.env.JWT_SECRET,
    { subject: String(user.id), expiresIn }
  );
}

async function register(req, res, next) {
  try {
    const { name, email, password, role } = req.validated.body;
    const existing = await findByEmail(email);
    if (existing) return next(Object.assign(new Error('Email already in use'), { status: 409 }));
    const user = await createUser({ name, email, password, role });
    const token = signToken(user);
    return res.status(201).json({ user, token });
  } catch (e) {
    return next(e);
  }
}

async function login(req, res, next) {
  try {
    const { email, password } = req.validated.body;
    const user = await findByEmail(email);
    if (!user) return next(Object.assign(new Error('Invalid credentials'), { status: 401 }));
    const ok = await verifyPassword(user, password);
    if (!ok) return next(Object.assign(new Error('Invalid credentials'), { status: 401 }));
    const token = signToken(user);
    const safeUser = { id: user.id, name: user.name, email: user.email, role: user.role };
    return res.json({ user: safeUser, token });
  } catch (e) {
    return next(e);
  }
}

module.exports = { register, login };

