// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },

  // Sử dụng runtime config để truy cập env variables
  runtimeConfig: {
    // Server-only (không expose ra client)
    mongodbUri: process.env.MONGODB_URI || '',
    jwtSecret: process.env.JWT_SECRET || 'default-secret',
    emailHost: process.env.EMAIL_HOST || '',
    emailPort: parseInt(process.env.EMAIL_PORT || '465'),
    emailSecure: process.env.EMAIL_SECURE === 'true',
    emailUser: process.env.EMAIL_USER || '',
    emailPassword: process.env.EMAIL_PASSWORD || '',
    emailFrom: process.env.EMAIL_FROM || '',
    emailFromName: process.env.EMAIL_FROM_NAME || '',
    otpExpiryMinutes: parseInt(process.env.OTP_EXPIRY_MINUTES || '10'),
    bankCode: process.env.BANK_CODE || 'VIB',
    bankAccount: process.env.BANK_ACCOUNT || '',
    bankAccountName: process.env.BANK_ACCOUNT_NAME || '',
    adminKey: process.env.ADMIN_KEY || 'default-admin-key',
    telegramBotToken: process.env.TELEGRAM_BOT_TOKEN || '',
    telegramChatId: process.env.TELEGRAM_CHAT_ID || '',

    // Public (có thể truy cập từ client)
    public: {
      bankCode: process.env.BANK_CODE || 'VIB',
      bankAccount: process.env.BANK_ACCOUNT || '024681999',
      bankAccountName: process.env.BANK_ACCOUNT_NAME || 'NGUYEN VAN A',
    },
  },

  // Global CSS
  css: ['@/assets/css/main.css'],

  // App metadata
  app: {
    head: {
      title: 'VPS Shop - Dịch vụ VPS chất lượng cao',
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        {
          name: 'description',
          content: 'Mua VPS giá rẻ, chất lượng cao. Hỗ trợ 24/7.',
        },
      ],
      link: [
        {
          rel: 'icon',
          type: 'image/png',
          href: '/favicon.png',
        },
        {
          rel: 'stylesheet',
          href: 'https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap',
        },
      ],
    },
  },
})
