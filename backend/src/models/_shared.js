import mongoose from 'mongoose';

/** Cloudinary rasmi uchun umumiy sub-schema */
export const mediaSchema = new mongoose.Schema(
  {
    url: { type: String, trim: true, maxlength: 1000 },
    publicId: { type: String, trim: true, maxlength: 300 },
  },
  { _id: false },
);

/** Ma'lumotlar JSON ga o'girilganda _id → id, __v olib tashlanadi */
export const baseToJSON = {
  virtuals: true,
  versionKey: false,
  transform(_doc, ret) {
    ret.id = ret._id?.toString();
    delete ret._id;
    delete ret.password;
    delete ret.emailVerificationToken;
    delete ret.passwordResetToken;
    return ret;
  },
};
