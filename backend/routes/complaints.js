import express from 'express';
import { Complaint } from '../models/Complaint.js';

const router = express.Router();

// Get Complaints
router.get('/', async (req, res) => {
  try {
    const complaints = await Complaint.find().sort({ createdAt: -1 });
    res.json(complaints);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch complaints' });
  }
});

// File Complaint
router.post('/', async (req, res) => {
  try {
    const { title, description, category, owner } = req.body;

    if (!title || !description || !category || !owner) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    const newComplaint = new Complaint({
      title,
      description,
      category,
      owner
    });

    await newComplaint.save();
    res.status(201).json(newComplaint);
  } catch (error) {
    res.status(500).json({ error: 'Failed to file complaint' });
  }
});

// Like/Upvote
router.post('/:id/react', async (req, res) => {
  try {
    const { id } = req.params;
    const { username } = req.body;

    const complaint = await Complaint.findById(id);
    if (!complaint) {
      return res.status(404).json({ error: 'Complaint not found' });
    }

    const index = complaint.likes.indexOf(username);
    if (index === -1) {
      complaint.likes.push(username);
    } else {
      complaint.likes.splice(index, 1);
    }

    await complaint.save();
    res.json(complaint);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update reaction' });
  }
});

// Update Status (Admins Only)
router.put('/:id/status', async (req, res) => {
  try {
    const { id } = req.params;
    const { status, role } = req.body;

    if (role !== 'admin') {
      return res.status(403).json({ error: 'Only admins can update status' });
    }

    const complaint = await Complaint.findById(id);
    if (!complaint) {
      return res.status(404).json({ error: 'Complaint not found' });
    }

    complaint.status = status;
    await complaint.save();
    res.json(complaint);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update status' });
  }
});

export default router;
