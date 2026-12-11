import mongoose from 'mongoose';

const contactSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 100 },
    email: { type: String, required: true, trim: true, lowercase: true, maxlength: 254 },
    message: { type: String, required: true, trim: true, minlength: 10, maxlength: 5000 },
    ipAddress: { type: String, default: '', maxlength: 64, select: false },
    ipHash: { type: String, default: '', maxlength: 64, select: false },
    status: { type: String, enum: ['new', 'read', 'archived'], default: 'new' },
    emailSent: { type: Boolean, default: false },
    emailError: { type: String, default: '', maxlength: 500 },
  },
  {
    timestamps: true,
  }
);

contactSchema.index({ status: 1, createdAt: -1 });

export const Contact = mongoose.models.Contact || mongoose.model('Contact', contactSchema);

