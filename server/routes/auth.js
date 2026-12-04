import { Router } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import authRateLimit from '../middleware/authRateLimit.js';

const r = Router();
r.use(authRateLimit);

const sendToken = (res, user, status = 200) => {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 32) {
    const error = new Error('Authentication is not configured on the server.');
    error.status = 503;
    throw error;
  }

  return res.status(status).json({
    token: jwt.sign({ id: user._id }, secret, { expiresIn: '7d' }),
    user: { name: user.name, email: user.email },
  });
};

const asyncHandler = (handler) => (req, res, next) =>
  Promise.resolve(handler(req, res, next)).catch(next);

r.post('/signup', asyncHandler(async (req, res) => {
  const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  const password = typeof req.body?.password === 'string' ? req.body.password : '';

  if (name.length < 2 || name.length > 60) {
    return res.status(400).json({ message: 'Name must be between 2 and 60 characters.' });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) {
    return res.status(400).json({ message: 'Enter a valid email address.' });
  }
  if (password.length < 8 || password.length > 128) {
    return res.status(400).json({ message: 'Password must be between 8 and 128 characters.' });
  }

  const existing = await User.findOne({ email }).select('_id');
  if (existing) {
    return res.status(409).json({ message: 'That email already has an account. Try logging in.' });
  }

  const user = await User.create({
    name,
    email,
    password: await bcrypt.hash(password, 12),
  });
  return sendToken(res, user, 201);
}));

r.post('/login', asyncHandler(async (req, res) => {
  const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  const password = typeof req.body?.password === 'string' ? req.body.password : '';

  if (!email || !password) {
    return res.status(400).json({ message: 'Enter your email and password.' });
  }

  const user = await User.findOne({ email });
  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({ message: 'Email or password is incorrect.' });
  }
  return sendToken(res, user);
}));

export default r;
