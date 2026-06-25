import express from 'express';
import { Task } from '../models/Task.js';

const router = express.Router();

// Get Tasks
router.get('/', async (req, res) => {
  try {
    const requester = req.query.username;
    const requesterRole = req.query.role || 'user';

    let tasks;
    if (requesterRole === 'admin') {
      tasks = await Task.find().sort({ createdAt: -1 });
    } else {
      tasks = await Task.find({
        $or: [
          { visibility: 'public' },
          { owner: requester }
        ]
      }).sort({ createdAt: -1 });
    }

    res.json(tasks);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch tasks' });
  }
});

// Create Task
router.post('/', async (req, res) => {
  try {
    const { text, visibility, owner } = req.body;

    if (!text || !owner) {
      return res.status(400).json({ error: 'Task text and owner are required' });
    }

    const newTask = new Task({
      text,
      visibility: ['public', 'private'].includes(visibility) ? visibility : 'public',
      owner
    });

    await newTask.save();
    res.status(201).json(newTask);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create task' });
  }
});

// Update Task
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { text, status, visibility, requester, role } = req.body;

    const task = await Task.findById(id);
    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }

    // Ownership or admin check
    if (task.owner !== requester && role !== 'admin') {
      return res.status(403).json({ error: 'Unauthorized to modify this task' });
    }

    if (text !== undefined) task.text = text;
    if (status !== undefined) task.status = status;
    if (visibility !== undefined) task.visibility = visibility;

    await task.save();
    res.json(task);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update task' });
  }
});

// Delete Task
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { requester, role } = req.body;

    const task = await Task.findById(id);
    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }

    // Ownership or admin check
    if (task.owner !== requester && role !== 'admin') {
      return res.status(403).json({ error: 'Unauthorized to delete this task' });
    }

    await task.deleteOne();
    res.json({ message: 'Task deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete task' });
  }
});

export default router;
