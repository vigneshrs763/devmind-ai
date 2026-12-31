import mongoose from 'mongoose';

const taskSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, trim: true, maxlength: 180 },
    category: { type: String, default: 'Sprint', trim: true },
    priority: { type: String, enum: ['High', 'Medium', 'Low'], default: 'Medium' },
    done: { type: Boolean, default: false },
    duration: { type: String, default: '40m' },
  },
  { timestamps: true }
);

export const Task = mongoose.model('Task', taskSchema);
