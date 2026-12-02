import mongoose from 'mongoose';
import { NOTIFICATION_TYPES } from '../config/constants.js';
import { baseToJSON } from './_shared.js';

const notificationSchema = new mongoose.Schema(
  {
    recipient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    sender: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    type: { type: String, enum: NOTIFICATION_TYPES, required: true },
    message: { type: String, trim: true, maxlength: 300 },
    // Bog'liq obyekt (post, competition, conversation, invitation ...)
    entity: {
      kind: { type: String, enum: ['post', 'competition', 'conversation', 'invitation', 'user', 'achievement'] },
      id: { type: mongoose.Schema.Types.ObjectId },
    },
    isRead: { type: Boolean, default: false },
  },
  { timestamps: true, toJSON: baseToJSON, toObject: { virtuals: true } },
);

notificationSchema.index({ recipient: 1, createdAt: -1 });
notificationSchema.index({ recipient: 1, isRead: 1 });
// 90 kundan keyin avtomatik o'chiriladi
notificationSchema.index({ createdAt: 1 }, { expireAfterSeconds: 60 * 60 * 24 * 90 });

export const Notification =
  mongoose.models.Notification || mongoose.model('Notification', notificationSchema);
