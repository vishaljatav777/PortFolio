import mongoose from 'mongoose';

const projectGalleryItemSchema = new mongoose.Schema(
  {
    url: { type: String, required: true, trim: true, maxlength: 500 },
    caption: { type: String, default: '', trim: true, maxlength: 240 },
    order: { type: Number, default: 0 },
  },
  { _id: false }
);

const projectCustomSectionSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 120 },
    body: { type: String, default: '', trim: true, maxlength: 6000 },
    order: { type: Number, default: 0 },
  },
  { _id: false }
);

const projectSchema = new mongoose.Schema(
  {
    id: { type: String, required: true, unique: true, trim: true, maxlength: 100 },
    title: { type: String, required: true, trim: true, maxlength: 120 },
    description: { type: String, required: true, trim: true, maxlength: 2000 },
    overview: { type: String, default: '', trim: true, maxlength: 8000 },
    architecture: { type: String, default: '', trim: true, maxlength: 8000 },
    engineeringDecisions: { type: String, default: '', trim: true, maxlength: 8000 },
    challenges: { type: String, default: '', trim: true, maxlength: 8000 },
    solutions: { type: String, default: '', trim: true, maxlength: 8000 },
    sectionGroup: { type: String, enum: ['signature', 'experiment'], default: 'signature' },
    tags: [{ type: String, trim: true, maxlength: 50 }],
    liveLink: { type: String, default: '', trim: true, maxlength: 500 },
    codeLink: { type: String, default: '', trim: true, maxlength: 500 },
    image: { type: String, default: '', trim: true, maxlength: 500 },
    images: [{ type: String, trim: true, maxlength: 500 }],
    gallery: { type: [projectGalleryItemSchema], default: [] },
    customSections: { type: [projectCustomSectionSchema], default: [] },
    videoUrl: { type: String, default: '', trim: true, maxlength: 500 },
    featured: { type: Boolean, default: false },
    order: { type: Number, default: 0 },
    status: { type: String, enum: ['draft', 'published'], default: 'published' },
    isVisible: { type: Boolean, default: true },
  },
  {
    timestamps: true,
  }
);

projectSchema.index({ order: 1, createdAt: -1 });
projectSchema.index({ featured: 1, order: 1 });
projectSchema.index({ status: 1, isVisible: 1, order: 1 });

export const Project = mongoose.models.Project || mongoose.model('Project', projectSchema);
