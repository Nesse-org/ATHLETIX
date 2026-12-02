import mongoose from 'mongoose';
import { baseToJSON } from './_shared.js';

const messageSchema = new mongoose.Schema(
  {
    conversation: { type: mongoose.Schema.Types.ObjectId, ref: 'Conversation', required: true },
    sender: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    content: { type: String, required: [true, 'Xabar matni majburiy'], trim: true, minlength: 1, maxlength: 2000 },
    readAt: { type: Date, default: null }, // null = o'qilmagan
  },
  { timestamps: true, toJSON: baseToJSON, toObject: { virtuals: true } },
);

messageSchema.virtual('isRead').get(function isRead() {
  return Boolean(this.readAt);
});

messageSchema.index({ conversation: 1, createdAt: -1 });
messageSchema.index({ conversation: 1, readAt: 1, sender: 1 });

export const Message = mongoose.models.Message || mongoose.model('Message', messageSchema);
