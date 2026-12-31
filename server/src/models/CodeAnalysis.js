import mongoose from 'mongoose';

const findingSchema = new mongoose.Schema(
  {
    severity: { type: String, enum: ['high', 'medium', 'low', 'info'], default: 'info' },
    category: { type: String, default: 'Code Quality' },
    title: { type: String, required: true },
    description: { type: String, default: '' },
    line: { type: Number, default: 0 },
    suggestion: { type: String, default: '' },
  },
  { _id: false }
);

const codeAnalysisSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    fileName: { type: String, default: 'snippet.js' },
    language: { type: String, required: true },
    analysisType: { type: String, required: true },
    source: { type: String, default: 'local-heuristic' },
    score: { type: Number, required: true },
    summary: { type: String, required: true },
    metrics: {
      lines: Number,
      activeLines: Number,
      commentRatio: String,
      complexity: String,
      complexityValue: Number,
    },
    findings: { type: [findingSchema], default: [] },
  },
  { timestamps: true }
);

export const CodeAnalysis = mongoose.model('CodeAnalysis', codeAnalysisSchema);
