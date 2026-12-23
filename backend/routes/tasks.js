import { Router } from 'express';
import mongoose from 'mongoose';
import Task from '../models/Task.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth);

// Users can only read and change their own tasks.
router.get('/', async (req, res) => {
  const tasks = await Task.find({ user: req.user.id }).sort({ createdAt: -1 });
  res.json(tasks);
});

router.post('/', async (req, res) => {
  const { title, description = '', dueDate = null } = req.body ?? {};
  if (typeof title !== 'string' || !title.trim()) {
    return res.status(400).json({ error: 'A task title is required' });
  }
  if (typeof description !== 'string') {
    return res.status(400).json({ error: 'Description must be text' });
  }
  const task = await Task.create({
    user: req.user.id,
    title: title.trim(),
    description: description.trim(),
    dueDate: dueDate || null,
  });
  res.status(201).location(`/api/tasks/${task.id}`).json(task);
});

router.patch('/:id', async (req, res) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) return res.status(404).json({ error: 'Task not found' });

  const updates = {};
  if (req.body.title !== undefined) {
    if (typeof req.body.title !== 'string' || !req.body.title.trim()) {
      return res.status(400).json({ error: 'Task title cannot be empty' });
    }
    updates.title = req.body.title.trim();
  }
  if (req.body.description !== undefined) {
    if (typeof req.body.description !== 'string') {
      return res.status(400).json({ error: 'Description must be text' });
    }
    updates.description = req.body.description.trim();
  }
  if (req.body.dueDate !== undefined) updates.dueDate = req.body.dueDate || null;
  if (req.body.isCompleted !== undefined) {
    if (typeof req.body.isCompleted !== 'boolean') {
      return res.status(400).json({ error: 'isCompleted must be true or false' });
    }
    updates.isCompleted = req.body.isCompleted;
  }
  if (!Object.keys(updates).length) return res.status(400).json({ error: 'No valid fields supplied' });

  const task = await Task.findOneAndUpdate(
    { _id: id, user: req.user.id },
    { $set: updates },
    { new: true, runValidators: true },
  );
  if (!task) return res.status(404).json({ error: 'Task not found' });
  res.json(task);
});

router.delete('/:id', async (req, res) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) return res.status(404).json({ error: 'Task not found' });
  const task = await Task.findOneAndDelete({ _id: id, user: req.user.id });
  if (!task) return res.status(404).json({ error: 'Task not found' });
  res.status(204).end();
});

export default router;
