import mongoose from 'mongoose';
import { MEDALS, SPORTS } from '../config/constants.js';
import { mediaSchema, baseToJSON } from './_shared.js';

const achievementSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    competitionName: { type: String, required: [true, 'Musobaqa nomi majburiy'], trim: true, maxlength: 150 },
    sport: { type: String, enum: SPORTS },
    date: {
      type: Date,
      required: [true, 'Sana majburiy'],
      validate: { validator: (d) => d <= new Date(), message: 'Yutuq sanasi kelajakda bo‘lishi mumkin emas' },
    },
    place: { type: Number, min: [1, 'O‘rin kamida 1'], max: 10000 },
    medal: { type: String, enum: MEDALS, default: 'none' },
    description: { type: String, trim: true, maxlength: 500 },
    certificate: { type: mediaSchema, default: () => ({}) },
  },
  { timestamps: true, toJSON: baseToJSON, toObject: { virtuals: true } },
);

achievementSchema.index({ user: 1, date: -1 });
achievementSchema.index({ medal: 1 });

export const Achievement =
  mongoose.models.Achievement || mongoose.model('Achievement', achievementSchema);
