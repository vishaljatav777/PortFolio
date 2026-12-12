import mongoose from 'mongoose';

// Retain admin security & CMS audit entries for 90 days automatically via MongoDB TTL
export const AUDIT_LOG_RETENTION_SECONDS = 90 * 24 * 60 * 60;

const adminAuditLogSchema = new mongoose.Schema(
  {
    adminId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'AdminUser',
      required: true,
      index: true,
    },
    action: {
      type: String,
      required: true,
      trim: true,
      maxlength: 60,
    },
    entityType: {
      type: String,
      required: true,
      trim: true,
      maxlength: 60,
    },
    entityId: {
      type: String,
      default: '',
      trim: true,
      maxlength: 120,
    },
    summary: {
      type: String,
      required: true,
      trim: true,
      maxlength: 300,
    },
    metadata: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },
  },
  {
    timestamps: true,
    collection: 'admin_audit_logs',
  }
);

adminAuditLogSchema.index({ createdAt: 1 }, { expireAfterSeconds: AUDIT_LOG_RETENTION_SECONDS });
adminAuditLogSchema.index({ entityType: 1, createdAt: -1 });

export const AdminAuditLog =
  mongoose.models.AdminAuditLog || mongoose.model('AdminAuditLog', adminAuditLogSchema);
