import mongoose from 'mongoose';

const taskSchema = new mongoose.Schema({
  text: { type: String, required: true },
  status: { type: String, required: true, enum: ['Pending', 'In Progress', 'Completed'], default: 'Pending' },
  visibility: { type: String, required: true, enum: ['public', 'private'], default: 'public' },
  createdAt: { type: Date, default: Date.now },
  owner: { type: String, required: true }
});

export const Task = mongoose.model('Task', taskSchema);
