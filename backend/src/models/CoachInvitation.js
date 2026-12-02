import mongoose from 'mongoose';
import { INVITATION_STATUS } from '../config/constants.js';
import { baseToJSON } from './_shared.js';

const coachInvitationSchema = new mongoose.Schema(
  {
    coach: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    athlete: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    message: { type: String, trim: true, maxlength: 500 },
    status: { type: String, enum: INVITATION_STATUS, default: 'pending' },
    respondedAt: { type: Date },
  },
  { timestamps: true, toJSON: baseToJSON, toObject: { virtuals: true } },
);

coachInvitationSchema.pre('validate', function noSelf() {
  if (this.coach && this.athlete && this.coach.equals(this.athlete)) {
    this.invalidate('athlete', 'O‘zingizga taklif yuborib bo‘lmaydi');
  }
});

// Bir juftlik uchun faqat bitta "pending" taklif bo'lishi mumkin
coachInvitationSchema.index(
  { coach: 1, athlete: 1 },
  { unique: true, partialFilterExpression: { status: 'pending' } },
);
coachInvitationSchema.index({ athlete: 1, status: 1, createdAt: -1 });
coachInvitationSchema.index({ coach: 1, status: 1, createdAt: -1 });

export const CoachInvitation =
  mongoose.models.CoachInvitation || mongoose.model('CoachInvitation', coachInvitationSchema);
