import mongoose from 'mongoose';

const reportSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, trim: true },
    period: { type: String, required: true },
    type: { type: String, default: 'Productivity' },
    status: { type: String, default: 'Saved in MongoDB' },
    score: { type: Number, default: 85, min: 0, max: 100 },
    highlights: { type: String, default: '' },
  },
  { timestamps: true }
);

export const Report = mongoose.model('Report', reportSchema);
