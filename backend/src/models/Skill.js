import mongoose from 'mongoose';

const skillSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    category: { type: String, required: true, trim: true, maxlength: 80 },
    iconKey: { type: String, default: '', trim: true, maxlength: 50 },
    imageUrl: { type: String, default: '', trim: true, maxlength: 500 },
    className: { type: String, default: '', trim: true, maxlength: 40 },
    proficiency: { type: String, default: '', trim: true, maxlength: 50 },
    order: { type: Number, default: 0 },
    status: { type: String, enum: ['draft', 'published'], default: 'published' },
    isVisible: { type: Boolean, default: true },
  },
  {
    timestamps: true,
    collection: 'skills',
  }
);

skillSchema.index({ category: 1, order: 1 });
skillSchema.index({ status: 1, isVisible: 1, order: 1 });

export const Skill = mongoose.models.Skill || mongoose.model('Skill', skillSchema);
