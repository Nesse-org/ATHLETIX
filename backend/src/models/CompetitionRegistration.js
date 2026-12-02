import mongoose from 'mongoose';
import { REGISTRATION_STATUS } from '../config/constants.js';
import { baseToJSON } from './_shared.js';

const registrationSchema = new mongoose.Schema(
  {
    competition: { type: mongoose.Schema.Types.ObjectId, ref: 'Competition', required: true },
    athlete: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    weightCategory: { type: String, trim: true, maxlength: 40 },
    note: { type: String, trim: true, maxlength: 300 },
    status: { type: String, enum: REGISTRATION_STATUS, default: 'pending', index: true },
    reviewedAt: { type: Date },
  },
  { timestamps: true, toJSON: baseToJSON, toObject: { virtuals: true } },
);

// Bitta sportchi bitta musobaqaga faqat bir marta ro'yxatdan o'tadi
registrationSchema.index({ competition: 1, athlete: 1 }, { unique: true });
registrationSchema.index({ athlete: 1, createdAt: -1 });
registrationSchema.index({ competition: 1, status: 1 });

export const CompetitionRegistration =
  mongoose.models.CompetitionRegistration ||
  mongoose.model('CompetitionRegistration', registrationSchema);
