import mongoose from 'mongoose';

const websiteRatingSchema = new mongoose.Schema(
  {
    rating: { type: Number, required: true, min: 1, max: 5 },
    feedback: { type: String, default: '', trim: true, maxlength: 500 },
    moderationStatus: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending',
    },
    raterHash: { type: String, required: true, unique: true, maxlength: 64, select: false },
    ipHash: { type: String, default: '', maxlength: 64, select: false },
  },
  {
    timestamps: true,
    collection: 'website_ratings',
  }
);

websiteRatingSchema.index({ moderationStatus: 1, createdAt: -1 });
websiteRatingSchema.index({ ipHash: 1, createdAt: -1 });

export const WebsiteRating =
  mongoose.models.WebsiteRating || mongoose.model('WebsiteRating', websiteRatingSchema);
