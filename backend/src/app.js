// Cấu hình ứng dụng Express
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const path = require('path');
const config = require('./config');
const routes = require('./routes');
const { uploadDir } = require('./middlewares/upload');

const app = express();

app.set('trust proxy', 1); // lấy đúng IP khách khi chạy sau 1 lớp proxy (nginx / Render)

// Header bảo mật. Cho phép trang frontend ở domain khác hiển thị ảnh của backend
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use(cors({ origin: config.clientUrl.split(','), credentials: true }));

// Giới hạn số request để chống spam / tấn công dò mật khẩu
const limitMessage = { message: 'Bạn thao tác quá nhanh, vui lòng thử lại sau ít phút' };
app.use('/api', rateLimit({ windowMs: 60 * 1000, limit: 300, standardHeaders: true, legacyHeaders: false, message: limitMessage }));
const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 20, standardHeaders: true, legacyHeaders: false, message: limitMessage });
['/api/auth/login', '/api/auth/admin-login', '/api/auth/register', '/api/auth/google', '/api/auth/forgot-password', '/api/auth/reset-password', '/api/contacts']
  .forEach((route) => app.post(route, authLimiter));
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true }));

// Phục vụ ảnh đã upload: /uploads/<tên file>
app.use('/uploads', express.static(uploadDir));
app.use('/images', express.static(path.join(__dirname, '..', 'public', 'images')));

app.get('/api/health', (req, res) => res.json({ status: 'ok', time: new Date() }));
app.use('/api', routes);

// Route không tồn tại
app.use('/api', (req, res) => res.status(404).json({ message: 'API không tồn tại' }));

// Middleware xử lý lỗi tập trung
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  const status = err.status || (err.name === 'MulterError' ? 400 : 500);
  if (status === 500) console.error(err);
  res.status(status).json({ message: status === 500 ? 'Lỗi máy chủ, vui lòng thử lại sau' : err.message });
});

module.exports = app;
