import mongoose from 'mongoose';
import { SPORTS } from '../config/constants.js';
import { mediaSchema, baseToJSON } from './_shared.js';

const licenseSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 120 },
    issuer: { type: String, trim: true, maxlength: 120 },
    year: { type: Number, min: 1950, max: new Date().getFullYear() + 1 },
  },
  { _id: true },
);

const memberSchema = new mongoose.Schema(
  {
    athlete: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    joinedAt: { type: Date, default: Date.now },
  },
  { _id: false },
);

const coachProfileSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    sports: {
      type: [{ type: String, enum: SPORTS }],
      validate: [(v) => v.length <= SPORTS.length, 'Sport turlari soni noto‘g‘ri'],
    },
    country: { type: String, trim: true, maxlength: 80 },
    city: { type: String, trim: true, maxlength: 80 },
    experienceYears: { type: Number, min: 0, max: 60, default: 0 },
    bio: { type: String, trim: true, maxlength: 1000 },
    licenses: { type: [licenseSchema], default: [] },

    team: {
      name: { type: String, trim: true, maxlength: 100 },
      logo: { type: mediaSchema, default: () => ({}) },
      members: {
        type: [memberSchema],
        default: [],
        validate: [(v) => v.length <= 300, 'Jamoada 300 tadan ortiq a’zo bo‘lishi mumkin emas'],
      },
    },
    savedAthletes: { type: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }], default: [] },
  },
  { timestamps: true, toJSON: baseToJSON, toObject: { virtuals: true } },
);

coachProfileSchema.index({ sports: 1 });
coachProfileSchema.index({ 'team.members.athlete': 1 });

export const CoachProfile =
  mongoose.models.CoachProfile || mongoose.model('CoachProfile', coachProfileSchema);
