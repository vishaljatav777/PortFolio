import mongoose from 'mongoose';

const adminSessionSchema = new mongoose.Schema(
  {
    sessionHash: {
      type: String,
      required: true,
      unique: true,
      maxlength: 64,
    },
    adminId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'AdminUser',
      required: true,
      index: true,
    },
    csrfTokenHash: {
      type: String,
      required: true,
      maxlength: 64,
    },
    tokenVersion: {
      type: Number,
      default: 0,
      min: 0,
    },
    expiresAt: {
      type: Date,
      required: true,
    },
    revokedAt: {
      type: Date,
      default: null,
    },
    userAgent: {
      type: String,
      default: '',
      maxlength: 300,
    },
    ipAddress: {
      type: String,
      default: '',
      maxlength: 64,
    },
  },
  {
    timestamps: true,
    collection: 'admin_sessions',
  }
);

// Automatically purge expired sessions after expiresAt passes
adminSessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
adminSessionSchema.index({ adminId: 1, revokedAt: 1 });

export const AdminSession =
  mongoose.models.AdminSession || mongoose.model('AdminSession', adminSessionSchema);
