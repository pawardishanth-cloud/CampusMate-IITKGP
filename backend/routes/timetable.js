import express from 'express';
import { Timetable } from '../models/Timetable.js';

const router = express.Router();

// Get user schedule
router.get('/', async (req, res) => {
  try {
    const { username } = req.query;
    if (!username) {
      return res.status(400).json({ error: 'Username query parameter is required' });
    }

    const schedule = await Timetable.find({ owner: username });
    res.json(schedule);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch timetable schedule' });
  }
});

// Create timetable slot
router.post('/', async (req, res) => {
  try {
    const { day, subject, time, classroom, owner } = req.body;

    if (!day || !subject || !time || !owner) {
      return res.status(400).json({ error: 'Day, subject, time, and owner are required' });
    }

    const newSlot = new Timetable({
      day,
      subject,
      time,
      classroom: classroom || '',
      owner
    });

    await newSlot.save();
    res.status(201).json(newSlot);
  } catch (error) {
    res.status(500).json({ error: 'Failed to add timetable slot' });
  }
});

// Delete timetable slot
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { username } = req.body; // Requester username passed in body

    const slot = await Timetable.findById(id);
    if (!slot) {
      return res.status(404).json({ error: 'Schedule slot not found' });
    }

    // Ownership check
    if (slot.owner !== username) {
      return res.status(403).json({ error: 'Unauthorized to delete this schedule' });
    }

    await slot.deleteOne();
    res.json({ message: 'Schedule deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete timetable slot' });
  }
});

export default router;
