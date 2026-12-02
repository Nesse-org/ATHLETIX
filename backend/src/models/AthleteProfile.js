import mongoose from 'mongoose';
import { SPORTS, EXPERIENCE_LEVELS } from '../config/constants.js';
import { baseToJSON } from './_shared.js';

const athleteProfileSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    sport: { type: String, enum: SPORTS, required: [true, 'Sport turi majburiy'], index: true },
    birthDate: {
      type: Date,
      validate: {
        validator: (d) => !d || (d < new Date() && d > new Date('1900-01-01')),
        message: 'Tug‘ilgan sana noto‘g‘ri',
      },
    },
    country: { type: String, trim: true, maxlength: 80, index: true },
    city: { type: String, trim: true, maxlength: 80, index: true },
    weightCategory: { type: String, trim: true, maxlength: 40, index: true },
    heightCm: { type: Number, min: [80, 'Bo‘y kamida 80 sm'], max: [260, 'Bo‘y 260 sm dan oshmasin'] },
    experienceYears: { type: Number, min: 0, max: 60, default: 0 },
    experienceLevel: { type: String, enum: EXPERIENCE_LEVELS, default: 'beginner', index: true },
    bio: { type: String, trim: true, maxlength: 1000 },
    teamName: { type: String, trim: true, maxlength: 100 },
    coach: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    organization: { type: mongoose.Schema.Types.ObjectId, ref: 'Organization', default: null },

    // Profil statistikasi (Achievement / registration servislari yangilab boradi)
    stats: {
      achievements: { type: Number, default: 0, min: 0 },
      gold: { type: Number, default: 0, min: 0 },
      silver: { type: Number, default: 0, min: 0 },
      bronze: { type: Number, default: 0, min: 0 },
      competitions: { type: Number, default: 0, min: 0 },
    },
  },
  { timestamps: true, toJSON: baseToJSON, toObject: { virtuals: true } },
);

athleteProfileSchema.virtual('age').get(function age() {
  if (!this.birthDate) return null;
  const diff = Date.now() - this.birthDate.getTime();
  return Math.floor(diff / (365.25 * 24 * 3600 * 1000));
});

athleteProfileSchema.index({ sport: 1, country: 1, city: 1 });
athleteProfileSchema.index({ birthDate: 1 });
athleteProfileSchema.index({ createdAt: -1, _id: -1 }); // Explore: so'nggi qo'shilganlar
athleteProfileSchema.index({ sport: 1, createdAt: -1 });
athleteProfileSchema.index({ bio: 'text', city: 'text', country: 'text' });

export const AthleteProfile =
  mongoose.models.AthleteProfile || mongoose.model('AthleteProfile', athleteProfileSchema);
