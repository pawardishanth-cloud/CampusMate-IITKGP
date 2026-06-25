import express from 'express';
import { Feedback } from '../models/Feedback.js';

const router = express.Router();

// Get Feedback
router.get('/', async (req, res) => {
  try {
    const feedback = await Feedback.find().sort({ createdAt: -1 });
    res.json(feedback);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch feedback' });
  }
});

// Submit Feedback
router.post('/', async (req, res) => {
  try {
    const { rating, comment, owner } = req.body;

    if (!rating || !owner) {
      return res.status(400).json({ error: 'Rating and owner are required' });
    }

    const newFeedback = new Feedback({
      rating: Number(rating),
      comment: comment || '',
      owner
    });

    await newFeedback.save();
    res.status(201).json(newFeedback);
  } catch (error) {
    res.status(500).json({ error: 'Failed to submit feedback' });
  }
});

export default router;
