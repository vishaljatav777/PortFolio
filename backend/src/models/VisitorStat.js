import mongoose from 'mongoose';

const visitorStatSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true, default: 'portfolio' },
    totalVisits: { type: Number, required: true, default: 0, min: 0 },
    uniqueVisitors: { type: Number, required: true, default: 0, min: 0 },
  },
  {
    timestamps: true,
    collection: 'visitor_stats',
  }
);

export const VisitorStat =
  mongoose.models.VisitorStat || mongoose.model('VisitorStat', visitorStatSchema);
