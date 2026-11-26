// Upload ảnh sản phẩm bằng multer, lưu vào thư mục backend/uploads
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { AppError } = require('../utils/helpers');

const uploadDir = path.join(__dirname, '..', '..', 'uploads');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  // Đặt tên file ngẫu nhiên để không bị trùng
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `${Date.now()}-${Math.round(Math.random() * 1e6)}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // tối đa 5MB
  fileFilter: (req, file, cb) => {
    const ok = /^image\/(png|jpe?g|webp|gif)$/.test(file.mimetype);
    cb(ok ? null : new AppError(400, 'Chỉ cho phép file ảnh (png, jpg, webp, gif)'), ok);
  },
});

module.exports = { upload, uploadDir };
