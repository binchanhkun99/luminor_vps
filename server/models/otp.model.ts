/**
 * OTP Model
 * Lưu mã OTP tạm thời, tự động xóa sau khi hết hạn (TTL index)
 */
import mongoose from 'mongoose'

const otpSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    lowercase: true,
    trim: true,
  },
  code: {
    type: String,
    required: true,
  },
  expiresAt: {
    type: Date,
    required: true,
    // TTL index - MongoDB tự động xóa document khi hết hạn
    index: { expires: 0 },
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
})

export const Otp = mongoose.models.Otp || mongoose.model('Otp', otpSchema)
