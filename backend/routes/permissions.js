import express from 'express';
import { Permission } from '../models/Permission.js';

const router = express.Router();

// Get Permissions
router.get('/', async (req, res) => {
  try {
    const permissions = await Permission.find().sort({ createdAt: -1 });
    res.json(permissions);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch documents' });
  }
});

// Upload Permission (Admins Only)
router.post('/', async (req, res) => {
  try {
    const { title, fileName, fileUrl, owner, role } = req.body;

    if (role !== 'admin') {
      return res.status(403).json({ error: 'Only admins can upload permission letters' });
    }

    const newPermission = new Permission({
      title,
      fileName,
      fileUrl,
      owner
    });

    await newPermission.save();
    res.status(201).json(newPermission);
  } catch (error) {
    res.status(500).json({ error: 'Failed to upload permission' });
  }
});

export default router;
