import express from 'express';
import helmet from 'helmet';
import authRouter from './routes/auth.js';
import tasksRouter from './routes/tasks.js';
import { connectToDatabase } from './db.js';
import { logger } from './middleware/logger.js';
import { notFound, errorHandler } from './middleware/errors.js';

const app = express();
const PORT = process.env.PORT ?? 3000;

app.use(helmet());
app.use(logger);
app.use(express.json({ limit: '20kb' }));

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));
app.use('/api/auth', authRouter);
app.use('/api/tasks', tasksRouter);

app.use('/api', notFound);
app.use((err, req, res, next) => {
  if (err.name === 'ValidationError') {
    return res.status(400).json({
      error: 'The task data is invalid',
      details: Object.values(err.errors).map((item) => item.message),
    });
  }
  if (err.code === 11000) return res.status(409).json({ error: 'An account with this email already exists' });
  if (err.type === 'entity.parse.failed') return res.status(400).json({ error: 'The request body is not valid JSON' });
  next(err);
});
app.use(errorHandler);

await connectToDatabase(process.env.MONGODB_URI);
app.listen(PORT, () => console.log(`Task Management API running at http://localhost:${PORT}`));
