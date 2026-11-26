// Middleware xác thực (authentication) và phân quyền (authorization)
const jwt = require('jsonwebtoken');
const config = require('../config');
const { User, Role } = require('../models');
const { ROLE_ADMIN, ROLE_CUSTOMER } = require('../utils/permissions');

// Tạo JWT chứa id người dùng
const signToken = (user) => jwt.sign({ id: user.id }, config.jwt.secret, { expiresIn: config.jwt.expiresIn });

// Đọc token từ header "Authorization: Bearer <token>" và tìm user tương ứng
async function getUserFromRequest(req) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return null;
  try {
    const payload = jwt.verify(token, config.jwt.secret);
    return await User.findByPk(payload.id, { include: Role });
  } catch {
    return null; // token sai hoặc hết hạn
  }
}

// Bắt buộc đăng nhập
async function requireAuth(req, res, next) {
  const user = await getUserFromRequest(req);
  if (!user) return res.status(401).json({ message: 'Vui lòng đăng nhập' });
  if (!user.isActive) return res.status(403).json({ message: 'Tài khoản đã bị khoá' });
  req.user = user;
  next();
}

// Không bắt buộc đăng nhập: nếu có token hợp lệ thì gắn req.user (dùng cho đặt hàng)
async function optionalAuth(req, res, next) {
  const user = await getUserFromRequest(req);
  if (user && user.isActive) req.user = user;
  next();
}

// Kiểm tra user có quyền `permission` trong trang quản trị không
function hasPermission(user, permission) {
  const role = user.Role;
  if (!role || role.name === ROLE_CUSTOMER) return false;
  if (role.name === ROLE_ADMIN) return true; // admin có mọi quyền
  if (!permission) return true; // chỉ cần là tài khoản quản trị
  return Array.isArray(role.permissions) && role.permissions.includes(permission);
}

// Dùng sau requireAuth: chặn nếu không có quyền
const requirePermission = (permission) => (req, res, next) => {
  if (!hasPermission(req.user, permission)) {
    return res.status(403).json({ message: 'Bạn không có quyền thực hiện chức năng này' });
  }
  next();
};

module.exports = { signToken, requireAuth, optionalAuth, requirePermission, hasPermission };
