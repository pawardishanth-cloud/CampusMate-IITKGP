import mongoose from 'mongoose';

const eventSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  clubName: { type: String, required: true },
  date: { type: String, required: true },
  venue: { type: String, required: true },
  fee: { type: String, default: 'Free' },
  status: { type: String, required: true, enum: ['Upcoming', 'Started', 'Ended'], default: 'Upcoming' },
  owner: { type: String, required: true },
  createdAt: { type: Date, default: Date.now }
});

export const Event = mongoose.model('Event', eventSchema);
