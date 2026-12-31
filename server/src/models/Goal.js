import mongoose from 'mongoose';

const goalSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    label: { type: String, required: true, trim: true, maxlength: 80 },
    current: { type: Number, default: 0, min: 0 },
    target: { type: Number, required: true, min: 1 },
    unit: { type: String, default: 'units', trim: true },
    color: { type: String, enum: ['purple', 'cyan', 'emerald', 'amber'], default: 'purple' },
  },
  { timestamps: true }
);

export const Goal = mongoose.model('Goal', goalSchema);
