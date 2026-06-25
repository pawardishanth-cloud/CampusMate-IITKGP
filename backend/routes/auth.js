import express from 'express';
import { User } from '../models/User.js';

const router = express.Router();

// Register
router.post('/register', async (req, res) => {
  try {
    const { name, username, email, password, role } = req.body;

    if (!name || !username || !email || !password || !role) {
      return res.status(400).json({ error: 'All fields are required' });
    }

    // IIT Kharagpur Email Validation: must end with @kgpian.iitkgp.ac.in
    const kgpEmailRegex = /^[a-zA-Z0-9._%+-]+@(?:[a-zA-Z0-9-]+\.)?kgpian\.iitkgp\.ac\.in$/;
    if (!kgpEmailRegex.test(email)) {
      return res.status(400).json({ error: 'Please use your official IIT Kharagpur email (@kgpian.iitkgp.ac.in)' });
    }

    // Check if username already exists
    const existingUsername = await User.findOne({ username: { $regex: new RegExp(`^${username}$`, 'i') } });
    if (existingUsername) {
      return res.status(400).json({ error: 'Username already taken' });
    }

    // Check if email already registered
    const existingEmail = await User.findOne({ email: { $regex: new RegExp(`^${email}$`, 'i') } });
    if (existingEmail) {
      return res.status(400).json({ error: 'Email already registered' });
    }

    const newUser = new User({
      name,
      username,
      email,
      password,
      role: ['admin', 'coordinator', 'user'].includes(role) ? role : 'user'
    });

    await newUser.save();

    const sessionUser = {
      id: newUser._id,
      name: newUser.name,
      username: newUser.username,
      email: newUser.email,
      role: newUser.role
    };

    res.status(201).json({ message: 'User registered successfully', user: sessionUser });
  } catch (error) {
    res.status(500).json({ error: 'Server registration error' });
  }
});

// Login
router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ error: 'Username and password are required' });
    }

    const user = await User.findOne({
      username: { $regex: new RegExp(`^${username}$`, 'i') },
      password
    });

    if (!user) {
      return res.status(401).json({ error: 'Invalid username or password' });
    }

    const sessionUser = {
      id: user._id,
      name: user.name,
      username: user.username,
      email: user.email,
      role: user.role
    };

    res.json({ message: 'Login successful', user: sessionUser });
  } catch (error) {
    res.status(500).json({ error: 'Server login error' });
  }
});

export default router;
