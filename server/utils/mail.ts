/**
 * Mail Service Utility
 * Gửi email OTP qua Zoho SMTP sử dụng nodemailer
 */
import nodemailer from 'nodemailer'

/**
 * Tạo transporter dựa trên runtime config
 */
function createTransporter() {
  const config = useRuntimeConfig()

  return nodemailer.createTransport({
    host: config.emailHost,
    port: config.emailPort,
    secure: config.emailSecure,
    auth: {
      user: config.emailUser,
      pass: config.emailPassword,
    },
  })
}

/**
 * Gửi email chứa mã OTP
 * @param to - Email người nhận
 * @param otp - Mã OTP 6 số
 */
export async function sendOtpEmail(to: string, otp: string): Promise<void> {
  const config = useRuntimeConfig()
  const transporter = createTransporter()

  const mailOptions = {
    from: `"${config.emailFromName}" <${config.emailFrom}>`,
    to,
    subject: 'Mã xác thực OTP - Luminor VPS',
    html: `
      <div style="font-family: 'Inter', Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #0f172a; color: #e2e8f0; padding: 40px; border-radius: 16px;">
        <div style="text-align: center; margin-bottom: 30px;">
          <h1 style="color: #818cf8; margin: 0; font-size: 28px;">Luminor VPS</h1>
        </div>
        <h2 style="color: #c7d2fe; font-size: 20px;">Mã xác thực của bạn</h2>
        <p style="font-size: 16px; color: #94a3b8;">Sử dụng mã OTP dưới đây để đăng nhập:</p>
        <div style="background: linear-gradient(135deg, #312e81, #1e1b4b); padding: 20px; text-align: center; margin: 24px 0; border-radius: 12px; border: 1px solid #4338ca;">
          <strong style="font-size: 32px; letter-spacing: 8px; color: #a5b4fc;">${otp}</strong>
        </div>
        <p style="font-size: 14px; color: #64748b;">
          Mã này sẽ hết hạn sau 10 phút. Không chia sẻ mã này với bất kỳ ai.
        </p>
        <hr style="border: none; border-top: 1px solid #1e293b; margin: 24px 0;" />
        <p style="font-size: 12px; color: #475569; text-align: center;">
          © ${new Date().getFullYear()} VPS Shop. All rights reserved.
        </p>
      </div>
    `,
  }

  try {
    await transporter.sendMail(mailOptions)
    console.log(`✅ OTP email sent to ${to}`)
  } catch (error) {
    console.error('❌ Error sending OTP email:', error)
    throw new Error('Failed to send OTP email')
  }
}
