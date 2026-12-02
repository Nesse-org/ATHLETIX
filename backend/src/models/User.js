import mongoose from 'mongoose';
import bcrypt from 'bcrypt';
import { ROLE_LIST, ROLES } from '../config/constants.js';
import { mediaSchema, baseToJSON } from './_shared.js';

const userSchema = new mongoose.Schema(
  {
    firstName: { type: String, required: [true, 'Ism majburiy'], trim: true, minlength: 2, maxlength: 50 },
    lastName: { type: String, required: [true, 'Familiya majburiy'], trim: true, minlength: 2, maxlength: 50 },
    username: {
      type: String,
      required: [true, 'Username majburiy'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^[a-z0-9_.]{3,30}$/, 'Username 3-30 belgi: a-z, 0-9, _ va . ruxsat etiladi'],
    },
    email: {
      type: String,
      required: [true, 'Email majburiy'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Email formati noto‘g‘ri'],
    },
    password: { type: String, required: [true, 'Parol majburiy'], minlength: [8, 'Parol kamida 8 belgi'], select: false },
    role: { type: String, enum: ROLE_LIST, default: ROLES.ATHLETE, index: true },
    avatar: { type: mediaSchema, default: () => ({}) },

    isEmailVerified: { type: Boolean, default: false },
    emailVerificationToken: { type: String, select: false },
    emailVerificationExpires: { type: Date, select: false },
    passwordResetToken: { type: String, select: false },
    passwordResetExpires: { type: Date, select: false },

    isBanned: { type: Boolean, default: false, index: true },
    banReason: { type: String, trim: true, maxlength: 300 },
    isVerifiedAccount: { type: Boolean, default: false }, // admin tasdiqlagan (verified badge)

    lastSeenAt: { type: Date },
    followersCount: { type: Number, default: 0, min: 0 },
    followingCount: { type: Number, default: 0, min: 0 },
    postsCount: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true, toJSON: baseToJSON, toObject: { virtuals: true } },
);

userSchema.index({ firstName: 'text', lastName: 'text', username: 'text' });
userSchema.index({ createdAt: -1 });

userSchema.virtual('fullName').get(function fullName() {
  return `${this.firstName} ${this.lastName}`;
});

userSchema.pre('save', async function hashPassword() {
  if (!this.isModified('password')) return;
  this.password = await bcrypt.hash(this.password, 12);
});

userSchema.methods.comparePassword = function comparePassword(plain) {
  return bcrypt.compare(plain, this.password);
};

export const User = mongoose.models.User || mongoose.model('User', userSchema);
