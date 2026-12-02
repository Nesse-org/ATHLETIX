import mongoose from 'mongoose';
import { SPORTS } from '../config/constants.js';
import { mediaSchema, baseToJSON } from './_shared.js';

const teamSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 100 },
    sport: { type: String, enum: SPORTS, required: true },
    athletes: { type: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }], default: [] },
  },
  { timestamps: true },
);

const organizationSchema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    name: { type: String, required: [true, 'Tashkilot nomi majburiy'], trim: true, minlength: 2, maxlength: 120, index: true },
    description: { type: String, trim: true, maxlength: 2000 },
    logo: { type: mediaSchema, default: () => ({}) },
    banner: { type: mediaSchema, default: () => ({}) },
    country: { type: String, trim: true, maxlength: 80 },
    city: { type: String, trim: true, maxlength: 80 },
    website: {
      type: String,
      trim: true,
      maxlength: 200,
      match: [/^https?:\/\/.+/i, 'Website http:// yoki https:// bilan boshlanishi kerak'],
    },
    sports: { type: [{ type: String, enum: SPORTS }], default: [] },
    foundedYear: { type: Number, min: 1800, max: new Date().getFullYear() },
    teams: { type: [teamSchema], default: [] },
    isVerified: { type: Boolean, default: false },
  },
  { timestamps: true, toJSON: baseToJSON, toObject: { virtuals: true } },
);

organizationSchema.index({ name: 'text', description: 'text' });

export const Organization =
  mongoose.models.Organization || mongoose.model('Organization', organizationSchema);
