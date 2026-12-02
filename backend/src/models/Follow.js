import mongoose from 'mongoose';
import { baseToJSON } from './_shared.js';

const followSchema = new mongoose.Schema(
  {
    follower: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    following: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: { createdAt: true, updatedAt: false }, toJSON: baseToJSON },
);

followSchema.pre('validate', function noSelfFollow() {
  if (this.follower && this.following && this.follower.equals(this.following)) {
    this.invalidate('following', 'O‘zingizga obuna bo‘lib bo‘lmaydi');
  }
});

followSchema.index({ follower: 1, following: 1 }, { unique: true });
followSchema.index({ following: 1, createdAt: -1 });
followSchema.index({ follower: 1, createdAt: -1 });

export const Follow = mongoose.models.Follow || mongoose.model('Follow', followSchema);
