import mongoose from 'mongoose';

const experienceSchema = new mongoose.Schema(
  {
    organization: { type: String, required: true, trim: true, maxlength: 160 },
    role: { type: String, required: true, trim: true, maxlength: 140 },
    startDate: { type: String, required: true, trim: true, maxlength: 40 },
    endDate: { type: String, default: '', trim: true, maxlength: 40 },
    isCurrent: { type: Boolean, default: false },
    description: { type: String, required: true, trim: true, maxlength: 3000 },
    technologies: [{ type: String, trim: true, maxlength: 50 }],
    order: { type: Number, default: 0 },
    status: { type: String, enum: ['draft', 'published'], default: 'published' },
    isVisible: { type: Boolean, default: true },
  },
  {
    timestamps: true,
    collection: 'experiences',
  }
);

experienceSchema.index({ status: 1, isVisible: 1, order: 1 });

export const Experience =
  mongoose.models.Experience || mongoose.model('Experience', experienceSchema);
