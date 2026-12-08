import mongoose from 'mongoose';

const resumeConfigSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true, default: 'primary' },
    sourceUrl: { type: String, required: true, trim: true, maxlength: 600 },
    downloadUrl: { type: String, default: '', trim: true, maxlength: 600 },
    externalUrl: { type: String, default: '', trim: true, maxlength: 600 },
    filename: { type: String, default: 'Vishal_Resume.pdf', trim: true, maxlength: 120 },
    isVisible: { type: Boolean, default: true },
  },
  {
    timestamps: true,
    collection: 'resume_configs',
  }
);

export const ResumeConfig =
  mongoose.models.ResumeConfig || mongoose.model('ResumeConfig', resumeConfigSchema);
