import 'dotenv/config';
import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import auth from './routes/auth.js';
import tasks from './routes/tasks.js';

const app = express();
app.disable('x-powered-by');
app.use(cors({ origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173' }));
app.use(express.json({ limit: '100kb' }));
app.use('/api/auth', auth);
app.use('/api/tasks', tasks);

app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);

  if (err?.code === 11000) {
    return res.status(409).json({ message: 'An account with that email already exists.' });
  }
  if (err?.name === 'ValidationError' || err?.name === 'CastError' || err?.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'The submitted data is invalid.' });
  }

  console.error('API error:', err);
  return res.status(err.status || 500).json({
    message: err.status ? err.message : 'Something went wrong on the server.',
  });
});

if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
  throw new Error('JWT_SECRET must be at least 32 characters long.');
}

mongoose
  .connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/taskflow')
  .then(() => app.listen(process.env.PORT || 5000, () => console.log('TaskFlow API ready')))
  .catch((error) => {
    console.error('MongoDB connection failed:', error.message);
    process.exit(1);
  });
