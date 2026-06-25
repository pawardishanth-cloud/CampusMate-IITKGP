import mongoose from 'mongoose';

const messMenuSchema = new mongoose.Schema({
  hallName: { type: String, required: true },
  day: { type: String, required: true, enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'] },
  breakfast: { type: String, default: '' },
  lunch: { type: String, default: '' },
  snacks: { type: String, default: '' },
  dinner: { type: String, default: '' },
  updatedBy: { type: String, default: 'System' },
  lastUpdated: { type: Date, default: Date.now }
});

// Compound index to ensure one menu per hall per day
messMenuSchema.index({ hallName: 1, day: 1 }, { unique: true });

export const MessMenu = mongoose.model('MessMenu', messMenuSchema);
