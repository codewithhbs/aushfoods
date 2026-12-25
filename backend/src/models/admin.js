import { Schema, model } from 'mongoose';

const AdminUser = new Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true },
    passwordHash: { type: String, required: true },
    tokenVersion: { type: Number, default: 0 }, // bump to sign out everywhere
  },
  { timestamps: true },
);

export const AdminUserModel = model('AdminUser', AdminUser);
