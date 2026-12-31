import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, default: 'Full-Stack Developer', trim: true },
    location: { type: String, default: '', trim: true },
    company: { type: String, default: '', trim: true },
    bio: { type: String, default: '', maxlength: 400 },
    githubUsername: { type: String, default: '', trim: true },
    preferences: {
      accent: { type: String, enum: ['purple', 'cyan', 'emerald'], default: 'purple' },
      ambientGlow: { type: Boolean, default: true },
      notifications: {
        weeklyDigest: { type: Boolean, default: true },
        codeAlerts: { type: Boolean, default: true },
        streakReminders: { type: Boolean, default: true },
        releaseNotes: { type: Boolean, default: false },
      },
      twoFactorPreview: { type: Boolean, default: false },
    },
  },
  { timestamps: true }
);

userSchema.methods.toSafeJSON = function toSafeJSON() {
  return {
    id: this._id.toString(),
    name: this.name,
    email: this.email,
    role: this.role,
    location: this.location,
    company: this.company,
    bio: this.bio,
    githubUsername: this.githubUsername,
    preferences: this.preferences,
    createdAt: this.createdAt,
  };
};

export const User = mongoose.model('User', userSchema);
