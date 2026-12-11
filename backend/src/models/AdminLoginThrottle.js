import mongoose from 'mongoose';

const adminLoginThrottleSchema = new mongoose.Schema(
  {
    throttleKey: {
      type: String,
      required: true,
      unique: true,
      maxlength: 64,
    },
    failedAttempts: {
      type: Number,
      default: 0,
      min: 0,
    },
    lockUntil: {
      type: Date,
      default: null,
    },
    expiresAt: {
      type: Date,
      required: true,
    },
  },
  {
    timestamps: false,
    collection: 'admin_login_throttles',
  }
);

// Automatically purge expired throttle buckets once expiresAt passes
adminLoginThrottleSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const AdminLoginThrottle =
  mongoose.models.AdminLoginThrottle ||
  mongoose.model('AdminLoginThrottle', adminLoginThrottleSchema);
