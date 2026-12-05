import mongoose from 'mongoose';

const SESSION_TTL_SECONDS = 180; // Auto-expire inactive sessions after 3 minutes

const visitorSessionSchema = new mongoose.Schema(
  {
    sessionHash: { type: String, required: true, unique: true, maxlength: 64 },
    visitorHash: { type: String, required: true, index: true, maxlength: 64 },
    lastActiveAt: { type: Date, required: true, default: Date.now },
  },
  {
    timestamps: false,
    collection: 'visitor_sessions',
  }
);

visitorSessionSchema.index({ lastActiveAt: 1 }, { expireAfterSeconds: SESSION_TTL_SECONDS });

export const VisitorSession =
  mongoose.models.VisitorSession || mongoose.model('VisitorSession', visitorSessionSchema);
