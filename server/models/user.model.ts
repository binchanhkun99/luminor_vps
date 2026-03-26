/**
 * User Model
 * Lưu thông tin người dùng - chỉ cần email cho OTP login
 */
import mongoose from 'mongoose'

const userSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
  },
  role: {
    type: String,
    enum: ['user', 'admin'],
    default: 'user',
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
})

// Tránh lỗi "OverwriteModelError" khi Nuxt hot-reload
export const User = mongoose.models.User || mongoose.model('User', userSchema)
