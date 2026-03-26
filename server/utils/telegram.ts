/**
 * Telegram Bot Notification Utility
 * Gửi thông báo đơn hàng mới vào channel Telegram
 */

/**
 * Gửi tin nhắn text vào channel/group Telegram
 */
export async function sendTelegramMessage(text: string): Promise<boolean> {
  const config = useRuntimeConfig()
  const botToken = config.telegramBotToken
  const chatId = config.telegramChatId

  if (!botToken || !chatId) {
    console.warn('[Telegram] Bot token hoặc chat ID chưa được cấu hình')
    return false
  }

  try {
    const url = `https://api.telegram.org/bot${botToken}/sendMessage`
    await $fetch(url, {
      method: 'POST',
      body: {
        chat_id: chatId,
        text,
        parse_mode: 'HTML',
      },
    })
    return true
  } catch (error) {
    console.error('[Telegram] Gửi thông báo thất bại:', error)
    return false
  }
}

/**
 * Format và gửi thông báo đơn hàng mới
 */
export async function notifyNewOrder(order: {
  packageName: string
  os: string
  months: number
  extraCpu: number
  extraRam: number
  extraStorage: number
  totalAmount: number
  transferContent: string
  userEmail: string
}): Promise<void> {
  const extras: string[] = []
  if (order.extraCpu > 0) extras.push(`+${order.extraCpu} CPU`)
  if (order.extraRam > 0) extras.push(`+${order.extraRam}GB RAM`)
  if (order.extraStorage > 0) extras.push(`+${order.extraStorage}GB Storage`)

  const extrasText = extras.length > 0 ? `\n📦 Nâng cấp: ${extras.join(', ')}` : ''
  const discountText = order.months === 3 ? ` (-5%)` : ''
  const amount = order.totalAmount.toLocaleString('vi-VN')

  const message = `🔔 <b>ĐƠN HÀNG MỚI</b>

👤 Email: <code>${order.userEmail}</code>
📋 Gói: <b>${order.packageName}</b> (x ${order.months} tháng${discountText})
💻 OS: ${order.os}${extrasText}
💰 Số tiền: <b>${amount} VNĐ</b>
📝 Nội dung CK: <code>${order.transferContent}</code>

⏳ Vui lòng kiểm tra chuyển khoản và xác nhận đơn hàng.`

  await sendTelegramMessage(message)
}
