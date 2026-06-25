import express from 'express';
import { Event } from '../models/Event.js';

const router = express.Router();

// Get Events
router.get('/', async (req, res) => {
  try {
    const events = await Event.find().sort({ createdAt: -1 });
    res.json(events);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch events' });
  }
});

// Create Event
router.post('/', async (req, res) => {
  try {
    const { title, description, clubName, date, venue, fee, owner, role } = req.body;

    if (role !== 'admin' && role !== 'coordinator') {
      return res.status(403).json({ error: 'Only admins and coordinators can create events' });
    }

    const newEvent = new Event({
      title,
      description,
      clubName,
      date,
      venue,
      fee: fee || 'Free',
      owner
    });

    await newEvent.save();
    res.status(201).json(newEvent);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create event' });
  }
});

// Delete Event
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { role } = req.body;

    if (role !== 'admin' && role !== 'coordinator') {
      return res.status(403).json({ error: 'Only admins and coordinators can delete events' });
    }

    await Event.findByIdAndDelete(id);
    res.json({ message: 'Event deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete event' });
  }
});

export default router;
