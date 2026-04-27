const express = require('express');
const { z } = require('zod');
const { validate } = require('../utils/validate');
const { register, login } = require('../controllers/authController');

const router = express.Router();

router.post(
  '/register',
  validate(z.object({
    body: z.object({
      name: z.string().min(1),
      email: z.string().email(),
      password: z.string().min(6),
      role: z.enum(['teacher', 'principal', 'student'])
    })
  })),
  register
);

router.post(
  '/login',
  validate(z.object({
    body: z.object({
      email: z.string().email(),
      password: z.string().min(1)
    })
  })),
  login
);

module.exports = router;

