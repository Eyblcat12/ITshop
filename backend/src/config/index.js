// Đọc biến môi trường từ file .env và gom vào 1 object config dùng chung
require('dotenv').config();

const serverUrl = process.env.SERVER_URL || 'http://localhost:5000';
// Đang chạy trên mạng thật (không phải localhost) -> bật các kiểm tra bảo mật chặt hơn
const isPublic = !/localhost|127\.0\.0\.1/.test(serverUrl);

const config = {
  port: Number(process.env.PORT) || 5000,
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  serverUrl,
  isPublic,
  // Trang thanh toán giả lập: chỉ cho phép khi chạy local, hoặc bật rõ ràng bằng ALLOW_MOCK_PAYMENT=true
  allowMockPayment: process.env.ALLOW_MOCK_PAYMENT === 'true' || (!isPublic && process.env.ALLOW_MOCK_PAYMENT !== 'false'),

  // .trim() để bỏ dấu cách / xuống dòng thừa khi copy-paste biến môi trường trên hosting
  db: {
    host: (process.env.DB_HOST || 'localhost').trim(),
    port: Number(process.env.DB_PORT) || 3306,
    name: (process.env.DB_NAME || 'itshop').trim(),
    user: (process.env.DB_USER || 'root').trim(),
    password: (process.env.DB_PASSWORD || '').trim(),
    // MySQL trên cloud (Aiven, TiDB...) bắt buộc kết nối SSL
    ssl: process.env.DB_SSL === 'true',
    // Nội dung file CA certificate (nếu có) để kiểm tra chứng chỉ server
    sslCa: process.env.DB_SSL_CA ? process.env.DB_SSL_CA.replace(/\\n/g, '\n') : '',
  },

  jwt: {
    secret: process.env.JWT_SECRET || 'itshop_dev_secret',
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  },

  mail: {
    host: process.env.MAIL_HOST,
    port: Number(process.env.MAIL_PORT) || 587,
    user: process.env.MAIL_USER,
    pass: process.env.MAIL_PASS,
    from: process.env.MAIL_FROM || 'ITshop <no-reply@itshop.local>',
  },

  googleClientId: process.env.GOOGLE_CLIENT_ID || '',

  vnpay: {
    tmnCode: process.env.VNP_TMN_CODE || '',
    hashSecret: process.env.VNP_HASH_SECRET || '',
    url: process.env.VNP_URL || 'https://sandbox.vnpayment.vn/paymentv2/vpcpay.html',
  },

  premium: {
    price: Number(process.env.PREMIUM_PRICE) || 99000,
    days: Number(process.env.PREMIUM_DAYS) || 30,
    discountPercent: Number(process.env.PREMIUM_DISCOUNT_PERCENT) || 5,
  },
};

module.exports = config;
