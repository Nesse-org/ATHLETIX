import mongoose from 'mongoose';
import { REPORT_REASONS } from '../config/constants.js';
import { mediaSchema, baseToJSON } from './_shared.js';

const reportSchema = new mongoose.Schema(
  {
    reporter: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    reason: { type: String, enum: REPORT_REASONS, required: true },
    details: { type: String, trim: true, maxlength: 500 },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: false },
);

const postSchema = new mongoose.Schema(
  {
    author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    content: { type: String, trim: true, maxlength: [2000, 'Post 2000 belgidan oshmasin'], default: '' },
    images: {
      type: [mediaSchema],
      default: [],
      validate: [(v) => v.length <= 4, 'Postga ko‘pi bilan 4 ta rasm qo‘shish mumkin'],
    },
    likes: { type: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }], default: [] },
    likesCount: { type: Number, default: 0, min: 0 },
    commentsCount: { type: Number, default: 0, min: 0 },

    // Moderatsiya
    reports: { type: [reportSchema], default: [] },
    reportsCount: { type: Number, default: 0, min: 0, index: true },
    isHidden: { type: Boolean, default: false, index: true },
  },
  { timestamps: true, toJSON: baseToJSON, toObject: { virtuals: true } },
);

postSchema.pre('validate', function requireContent() {
  if (!this.content && (!this.images || this.images.length === 0)) {
    this.invalidate('content', 'Post matni yoki rasmi bo‘lishi kerak');
  }
});

postSchema.index({ author: 1, createdAt: -1 });
postSchema.index({ createdAt: -1 });
postSchema.index({ likes: 1 });

export const Post = mongoose.models.Post || mongoose.model('Post', postSchema);
