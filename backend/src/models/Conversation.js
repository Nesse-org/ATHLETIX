import mongoose from 'mongoose';
import { baseToJSON } from './_shared.js';

const conversationSchema = new mongoose.Schema(
  {
    participants: {
      type: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
      required: true,
      validate: [
        {
          validator: (v) => v.length === 2,
          message: 'Private suhbatda aynan 2 ishtirokchi bo‘lishi kerak',
        },
        {
          validator: (v) => v.length === 2 && !v[0].equals(v[1]),
          message: 'O‘zingiz bilan suhbat ochib bo‘lmaydi',
        },
      ],
    },
    // Tartiblangan "idA_idB" — bir juftlik uchun faqat bitta suhbat bo'lishini kafolatlaydi
    participantsKey: { type: String, required: true, unique: true },
    lastMessage: { type: mongoose.Schema.Types.ObjectId, ref: 'Message' },
    lastMessageAt: { type: Date, default: Date.now },
    unreadCounts: { type: Map, of: Number, default: {} },
  },
  { timestamps: true, toJSON: baseToJSON, toObject: { virtuals: true } },
);

export const buildParticipantsKey = (a, b) => [String(a), String(b)].sort().join('_');

conversationSchema.pre('validate', function setKey() {
  if (this.participants?.length === 2) {
    this.participantsKey = buildParticipantsKey(this.participants[0], this.participants[1]);
  }
});

conversationSchema.index({ participants: 1, lastMessageAt: -1 });

export const Conversation =
  mongoose.models.Conversation || mongoose.model('Conversation', conversationSchema);
