import mongoose from 'mongoose';

const permissionSchema = new mongoose.Schema({
  title: { type: String, required: true },
  fileName: { type: String, required: true },
  fileUrl: { type: String, required: true },
  owner: { type: String, required: true },
  createdAt: { type: Date, default: Date.now }
});

export const Permission = mongoose.model('Permission', permissionSchema);
