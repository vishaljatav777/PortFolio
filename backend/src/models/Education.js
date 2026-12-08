import mongoose from 'mongoose';

const educationSchema = new mongoose.Schema(
  {
    institution: { type: String, required: true, trim: true, maxlength: 200 },
    qualification: { type: String, required: true, trim: true, maxlength: 160 },
    fieldOfStudy: { type: String, default: '', trim: true, maxlength: 160 },
    startDate: { type: String, default: '', trim: true, maxlength: 40 },
    endDate: { type: String, default: '', trim: true, maxlength: 40 },
    dateLabel: { type: String, default: '', trim: true, maxlength: 60 },
    description: { type: String, default: '', trim: true, maxlength: 2000 },
    details: [{ type: String, trim: true, maxlength: 500 }],
    order: { type: Number, default: 0 },
    status: { type: String, enum: ['draft', 'published'], default: 'published' },
    isVisible: { type: Boolean, default: true },
  },
  {
    timestamps: true,
    collection: 'educations',
  }
);

educationSchema.index({ status: 1, isVisible: 1, order: 1 });

export const Education = mongoose.models.Education || mongoose.model('Education', educationSchema);
