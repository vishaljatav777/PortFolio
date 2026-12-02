import mongoose from 'mongoose';

const projectSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, trim: true, maxlength: 100 },
    title: { type: String, required: true, trim: true, maxlength: 120 },
    description: { type: String, required: true, trim: true, maxlength: 2000 },
    tags: [{ type: String, trim: true, maxlength: 50 }],
    liveLink: { type: String, default: '', trim: true, maxlength: 500 },
    codeLink: { type: String, default: '', trim: true, maxlength: 500 },
    image: { type: String, default: '', trim: true, maxlength: 500 },
    featured: { type: Boolean, default: false },
    order: { type: Number, default: 0 },
  },
  {
    timestamps: true,
  }
);

projectSchema.index({ order: 1, createdAt: -1 });
projectSchema.index({ featured: 1, order: 1 });

export const Project = mongoose.models.Project || mongoose.model('Project', projectSchema);

