// Cấu hình ứng dụng Express
const express = require('express');
const cors = require('cors');
const path = require('path');
const config = require('./config');
const routes = require('./routes');
const { uploadDir } = require('./middlewares/upload');

const app = express();

app.set('trust proxy', true); // lấy đúng IP khách khi chạy sau nginx
app.use(cors({ origin: config.clientUrl.split(','), credentials: true }));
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
