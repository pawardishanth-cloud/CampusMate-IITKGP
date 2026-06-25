import mongoose from 'mongoose';

const complaintSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  category: { type: String, required: true, enum: ['Academic', 'Infrastructure', 'Administrative', 'Other'] },
  status: { type: String, required: true, enum: ['Pending', 'Under Review', 'Resolved'], default: 'Pending' },
  owner: { type: String, required: true },
  likes: { type: [String], default: [] },
  createdAt: { type: Date, default: Date.now }
});

export const Complaint = mongoose.model('Complaint', complaintSchema);
