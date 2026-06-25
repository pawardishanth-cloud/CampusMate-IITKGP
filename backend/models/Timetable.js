import mongoose from 'mongoose';

const timetableSchema = new mongoose.Schema({
  day: { type: String, required: true, enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'] },
  subject: { type: String, required: true },
  time: { type: String, required: true },
  classroom: { type: String, default: '' },
  owner: { type: String, required: true },
  createdAt: { type: Date, default: Date.now }
});

export const Timetable = mongoose.model('Timetable', timetableSchema);
