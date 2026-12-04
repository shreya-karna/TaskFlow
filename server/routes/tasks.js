import { Router } from 'express';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import Task from '../models/Task.js';

const r = Router();
const asyncHandler = (handler) => (req, res, next) =>
  Promise.resolve(handler(req, res, next)).catch(next);

r.use((req, res, next) => {
  try {
    const header = req.headers.authorization || '';
    const [scheme, token] = header.split(' ');
    if (scheme !== 'Bearer' || !token || !process.env.JWT_SECRET) {
      return res.status(401).json({ message: 'Please log in to continue.' });
    }
    req.uid = jwt.verify(token, process.env.JWT_SECRET).id;
    return next();
  } catch {
    return res.status(401).json({ message: 'Your session is invalid or has expired. Log in again.' });
  }
});

const pick = (body = {}) => {
  const input = body && typeof body === 'object' && !Array.isArray(body) ? body : {};
  const output = {};

  if ('title' in input) output.title = typeof input.title === 'string' ? input.title.trim() : input.title;
  if ('status' in input) output.status = input.status;
  if ('priority' in input) output.priority = input.priority;
  if ('description' in input) output.description = input.description;
  if ('due' in input) output.due = input.due || null;
  if ('tags' in input) {
    output.tags = Array.isArray(input.tags)
      ? input.tags.map((tag) => String(tag).trim()).filter(Boolean).slice(0, 6)
      : [];
  }
  return output;
};

r.get('/', asyncHandler(async (req, res) => {
  const tasks = await Task.find({ user: req.uid }).sort('-createdAt').limit(200).lean();
  return res.json(tasks);
}));

r.post('/', asyncHandler(async (req, res) => {
  const data = pick(req.body);
  if (typeof data.title !== 'string' || !data.title.trim()) {
    return res.status(400).json({ message: 'Give the task a title.' });
  }
  const task = await Task.create({ ...data, user: req.uid });
  return res.status(201).json(task);
}));

r.put('/:id', asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: 'Invalid task ID.' });
  }
  const data = pick(req.body);
  if ('title' in data && (typeof data.title !== 'string' || !data.title.trim())) {
    return res.status(400).json({ message: 'Task title cannot be empty.' });
  }
  const task = await Task.findOneAndUpdate(
    { _id: req.params.id, user: req.uid },
    data,
    { new: true, runValidators: true }
  );
  return task ? res.json(task) : res.status(404).json({ message: 'Task not found.' });
}));

r.delete('/:id', asyncHandler(async (req, res) => {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ message: 'Invalid task ID.' });
  }
  const result = await Task.deleteOne({ _id: req.params.id, user: req.uid });
  return result.deletedCount ? res.json({ ok: true }) : res.status(404).json({ message: 'Task not found.' });
}));

export default r;
