import mongoose from 'mongoose';

const projectPlanSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    name: { type: String, required: true, trim: true, maxlength: 120 },
    description: { type: String, default: '', maxlength: 1200 },
    category: { type: String, required: true },
    language: { type: String, required: true },
    experience: { type: String, required: true },
    source: { type: String, default: 'blueprint-generator' },
    architecture: [{ layer: String, detail: String, _id: false }],
    techStack: [String],
    roadmap: [{ phase: String, duration: String, goal: String, _id: false }],
    tasks: [{ title: String, effort: String, owner: String, _id: false }],
    challenges: [{ title: String, mitigation: String, _id: false }],
  },
  { timestamps: true }
);

export const ProjectPlan = mongoose.model('ProjectPlan', projectPlanSchema);
