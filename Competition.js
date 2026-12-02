import mongoose from 'mongoose';
import { SPORTS, COMPETITION_STATUS } from '../config/constants.js';
import { mediaSchema, baseToJSON } from './_shared.js';

const competitionSchema = new mongoose.Schema(
  {
    title: { type: String, required: [true, 'Musobaqa nomi majburiy'], trim: true, minlength: 3, maxlength: 150 },
    description: { type: String, trim: true, maxlength: 3000 },
    sport: { type: String, enum: SPORTS, required: [true, 'Sport turi majburiy'], index: true },
    date: { type: Date, required: [true, 'Musobaqa sanasi majburiy'], index: true },
    endDate: { type: Date },
    location: {
      country: { type: String, trim: true, maxlength: 80 },
      city: { type: String, trim: true, maxlength: 80 },
      address: { type: String, trim: true, maxlength: 200 },
    },
    ageCategory: {
      min: { type: Number, min: 3, max: 100 },
      max: { type: Number, min: 3, max: 100 },
    },
    weightCategories: { type: [{ type: String, trim: true, maxlength: 40 }], default: [] },
    registrationDeadline: { type: Date, required: [true, 'Ro‘yxatdan o‘tish muddati majburiy'] },
    maxParticipants: { type: Number, min: 1, max: 100000 },
    participantsCount: { type: Number, default: 0, min: 0 },
    organizer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    organization: { type: mongoose.Schema.Types.ObjectId, ref: 'Organization' },
    banner: { type: mediaSchema, default: () => ({}) },
    status: { type: String, enum: COMPETITION_STATUS, default: 'open', index: true },
  },
  { timestamps: true, toJSON: baseToJSON, toObject: { virtuals: true } },
);

competitionSchema.pre('validate', function checkDates() {
  if (this.registrationDeadline && this.date && this.registrationDeadline > this.date) {
    this.invalidate('registrationDeadline', 'Ro‘yxatdan o‘tish muddati musobaqa sanasidan oldin bo‘lishi kerak');
  }
  if (this.endDate && this.date && this.endDate < this.date) {
    this.invalidate('endDate', 'Tugash sanasi boshlanish sanasidan oldin bo‘lishi mumkin emas');
  }
  const { min, max } = this.ageCategory || {};
  if (min != null && max != null && min > max) {
    this.invalidate('ageCategory.min', 'Minimal yosh maksimaldan katta bo‘lishi mumkin emas');
  }
});

competitionSchema.virtual('isRegistrationOpen').get(function isOpen() {
  return (
    this.status === 'open' &&
    this.registrationDeadline > new Date() &&
    (!this.maxParticipants || this.participantsCount < this.maxParticipants)
  );
});

competitionSchema.index({ sport: 1, date: 1 });
competitionSchema.index({ status: 1, date: 1 }); // upcoming / completed ro'yxatlari
competitionSchema.index({ title: 'text', description: 'text' });

export const Competition =
  mongoose.models.Competition || mongoose.model('Competition', competitionSchema);
