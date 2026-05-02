/**
 * Order Model
 * Lưu thông tin đơn hàng VPS (bao gồm cấu hình tùy chỉnh và thông tin VPS)
 */
import mongoose from 'mongoose'

const orderSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  packageId: {
    type: String,
    required: true,
  },
  packageName: {
    type: String,
    required: true,
  },
  // Giá gốc của gói
  amount: {
    type: Number,
    required: true,
  },

  // === Cấu hình tùy chỉnh từ trang checkout ===
  // Hệ điều hành
  os: {
    type: String,
    default: 'Windows Server 2022',
  },
  // Chu kỳ thanh toán (số tháng)
  months: {
    type: Number,
    default: 1,
  },
  // RAM thêm (GB), +25,000 VNĐ/GB
  extraRam: {
    type: Number,
    default: 0,
  },
  // Storage thêm (GB), +2,000 VNĐ/GB
  extraStorage: {
    type: Number,
    default: 0,
  },
  // CPU thêm (core), +35,000 VNĐ/core
  extraCpu: {
    type: Number,
    default: 0,
  },
  // Tổng tiền sau khi tính phụ phí
  totalAmount: {
    type: Number,
    required: true,
  },

  // Nội dung chuyển khoản (VD: "VPS Basic ABC123")
  transferContent: {
    type: String,
    required: true,
  },

  // Trạng thái: pending (chờ thanh toán), confirmed (đã xác nhận)
  status: {
    type: String,
    enum: ['pending', 'confirmed'],
    default: 'pending',
  },

  // === Thông tin VPS do admin gửi sau khi xác nhận ===
  vpsInfo: {
    ip: { type: String, default: '' },
    username: { type: String, default: '' },
    password: { type: String, default: '' },
    note: { type: String, default: '' },
  },

  // Thời gian admin xác nhận
  confirmedAt: {
    type: Date,
    default: null,
  },

  // Ngày hết hạn VPS
  expiredAt: {
    type: Date,
    default: null,
  },

  // Trạng thái đang yêu cầu gia hạn
  isRenewing: {
    type: Boolean,
    default: false,
  },

  createdAt: {
    type: Date,
    default: Date.now,
  },
})

export const Order = mongoose.models.Order || mongoose.model('Order', orderSchema)
