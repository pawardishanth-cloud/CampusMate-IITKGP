import express from 'express';
import cors from 'cors';
import { connectDB } from './config/db.js';

// Import Modular Routers
import authRoutes from './routes/auth.js';
import taskRoutes from './routes/tasks.js';
import eventRoutes from './routes/events.js';
import complaintRoutes from './routes/complaints.js';
import permissionRoutes from './routes/permissions.js';
import feedbackRoutes from './routes/feedback.js';
import timetableRoutes from './routes/timetable.js';
import messRoutes from './routes/mess.js';

const app = express();
const PORT = 3000;

// Enable CORS and JSON parsing
app.use(cors());
app.use(express.json());

// Initialize Database Connection
connectDB();

// Attach API Routes
app.use('/api/auth', authRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/complaints', complaintRoutes);
app.use('/api/permissions', permissionRoutes);
app.use('/api/feedback', feedbackRoutes);
app.use('/api/timetable', timetableRoutes);
app.use('/api/mess', messRoutes);

// Start listening
app.listen(PORT, () => {
  console.log(`🚀 IIT Kharagpur CampusMate Backend API running on http://localhost:${PORT}`);
});
