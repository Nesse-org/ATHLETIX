import mongoose from 'mongoose';
import { baseToJSON } from './_shared.js';

const commentSchema = new mongoose.Schema(
  {
    post: { type: mongoose.Schema.Types.ObjectId, ref: 'Post', required: true },
    author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    content: { type: String, required: [true, 'Izoh matni majburiy'], trim: true, minlength: 1, maxlength: 1000 },
  },
  { timestamps: true, toJSON: baseToJSON, toObject: { virtuals: true } },
);

commentSchema.index({ post: 1, createdAt: -1 });
commentSchema.index({ author: 1 });

export const Comment = mongoose.models.Comment || mongoose.model('Comment', commentSchema);
