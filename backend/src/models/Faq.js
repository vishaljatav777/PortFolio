import mongoose from 'mongoose';

const faqSchema = new mongoose.Schema(
  {
    question: { type: String, required: true, trim: true, maxlength: 300 },
    answer: { type: String, required: true, trim: true, maxlength: 2500 },
    category: { type: String, default: 'General', trim: true, maxlength: 80 },
    order: { type: Number, default: 0 },
    status: { type: String, enum: ['draft', 'published'], default: 'published' },
    isVisible: { type: Boolean, default: true },
  },
  {
    timestamps: true,
    collection: 'faqs',
  }
);

faqSchema.index({ status: 1, isVisible: 1, order: 1 });

export const Faq = mongoose.models.Faq || mongoose.model('Faq', faqSchema);
