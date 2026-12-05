import mongoose from 'mongoose';

const visitorIdentitySchema = new mongoose.Schema(
  {
    visitorHash: { type: String, required: true, unique: true, maxlength: 64 },
    firstVisitAt: { type: Date, required: true, default: Date.now },
    lastVisitAt: { type: Date, required: true, default: Date.now },
  },
  {
    timestamps: false,
    collection: 'visitor_identities',
  }
);

export const VisitorIdentity =
  mongoose.models.VisitorIdentity || mongoose.model('VisitorIdentity', visitorIdentitySchema);
