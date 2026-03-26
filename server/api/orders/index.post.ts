/**
 * API: POST /api/orders
 * Tạo đơn hàng mới từ trang checkout - yêu cầu đăng nhập
 * Nhận thêm: os, extraRam, extraStorage, extraCpu, totalAmount
 */
import { Order } from '../../models/order.model'

// Giá phụ phí (VNĐ)
const PRICE_PER_RAM_GB = 25000
const PRICE_PER_STORAGE_GB = 2000
const PRICE_PER_CPU_CORE = 35000

export default defineEventHandler(async (event) => {
  // Kiểm tra authentication
  const token = getCookie(event, 'auth_token')
  if (!token) {
    throw createError({ statusCode: 401, message: 'Chưa đăng nhập' })
  }

  const payload = verifyToken(token)
  if (!payload) {
    throw createError({ statusCode: 401, message: 'Token không hợp lệ' })
  }

  const body = await readBody(event)
  const { packageId, packageName, amount, os, extraRam, extraStorage, extraCpu, months } = body

  if (!packageId || !packageName || !amount) {
    throw createError({
      statusCode: 400,
      message: 'Thiếu thông tin gói VPS',
    })
  }

  // Tính tổng tiền (base + phụ phí) theo chu kỳ (months)
  const orderMonths = months || 1
  const basePriceMultiplier = orderMonths === 3 ? (orderMonths * 0.95) : orderMonths
  const baseCost = amount * basePriceMultiplier

  const ramCost = (extraRam || 0) * PRICE_PER_RAM_GB * orderMonths
  const storageCost = (extraStorage || 0) * PRICE_PER_STORAGE_GB * orderMonths
  const cpuCost = (extraCpu || 0) * PRICE_PER_CPU_CORE * orderMonths
  const totalAmount = baseCost + ramCost + storageCost + cpuCost

  // Tạo nội dung chuyển khoản unique
  const orderCode = Date.now().toString(36).toUpperCase()
  const transferContent = `VPS ${packageName} ${orderCode}`

  const order = await Order.create({
    userId: payload.userId,
    packageId,
    packageName,
    amount,
    os: os || 'Windows Server 2022',
    extraRam: extraRam || 0,
    extraStorage: extraStorage || 0,
    extraCpu: extraCpu || 0,
    months: orderMonths,
    totalAmount,
    transferContent,
    status: 'pending',
  })

  // Gửi thông báo Telegram (không block response nếu fail)
  notifyNewOrder({
    packageName: order.packageName,
    os: order.os || 'Windows Server 2022',
    extraCpu: order.extraCpu || 0,
    extraRam: order.extraRam || 0,
    extraStorage: order.extraStorage || 0,
    months: order.months || 1,
    totalAmount: order.totalAmount,
    transferContent: order.transferContent,
    userEmail: payload.email || 'N/A',
  }).catch((err) => console.error('[Telegram] Error:', err))

  return {
    success: true,
    order: {
      id: order._id,
      packageName: order.packageName,
      amount: order.amount,
      totalAmount: order.totalAmount,
      transferContent: order.transferContent,
      status: order.status,
      createdAt: order.createdAt,
    },
  }
})
