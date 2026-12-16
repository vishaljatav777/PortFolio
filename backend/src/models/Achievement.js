import mongoose from 'mongoose';

const achievementSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 160 },
    issuer: { type: String, required: true, trim: true, maxlength: 120 },
    year: { type: String, default: '', trim: true, maxlength: 16 },
    issueDate: { type: String, default: '', trim: true, maxlength: 40 },
    credentialUrl: { type: String, default: '', trim: true, maxlength: 500 },
    certificateImage: { type: String, default: '', trim: true, maxlength: 500 },
    category: {
      type: String,
      enum: ['competition', 'program', 'certification', 'milestone'],
      default: 'certification',
    },
    iconKey: { type: String, default: 'certificate', trim: true, maxlength: 50 },
    description: { type: String, required: true, trim: true, maxlength: 1500 },
    featured: { type: Boolean, default: false },
    order: { type: Number, default: 0 },
    status: { type: String, enum: ['draft', 'published'], default: 'published' },
    isVisible: { type: Boolean, default: true },
  },
  {
    timestamps: true,
    collection: 'achievements',
  }
);

achievementSchema.index({ status: 1, isVisible: 1, order: 1 });

export const Achievement =
  mongoose.models.Achievement || mongoose.model('Achievement', achievementSchema);
