// Xử lý đăng ký, đăng nhập (thường / Google / admin), hồ sơ cá nhân, đổi & quên mật khẩu
const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const { OAuth2Client } = require('google-auth-library');
const { Op } = require('sequelize');
const config = require('../config');
const { User, Role } = require('../models');
const { signToken, hasPermission } = require('../middlewares/auth');
const { AppError, asyncHandler } = require('../utils/helpers');
const { ROLE_ADMIN, ROLE_CUSTOMER } = require('../utils/permissions');
const mail = require('../services/mail');

const googleClient = new OAuth2Client();

// Chuyển user thành object trả về cho frontend (không lộ mật khẩu)
function toUserDTO(user) {
  const role = user.Role;
  return {
    id: user.id,
    fullName: user.fullName,
    email: user.email,
    phone: user.phone,
    address: user.address,
    avatar: user.avatar,
    isActive: user.isActive,
    premiumUntil: user.premiumUntil,
    isPremium: Boolean(user.premiumUntil && new Date(user.premiumUntil) > new Date()),
    hasPassword: user.password !== undefined ? Boolean(user.password) : undefined,
    role: role ? role.name : null,
    permissions: role ? (role.name === ROLE_ADMIN ? 'all' : role.permissions) : [],
    isStaff: role ? role.name !== ROLE_CUSTOMER : false,
    createdAt: user.createdAt,
  };
}

const authResponse = (user) => ({ token: signToken(user), user: toUserDTO(user) });

// Lấy user kèm mật khẩu để so sánh
const findWithSecret = (where) => User.scope('withSecret').findOne({ where, include: Role });

// POST /api/auth/register
const register = asyncHandler(async (req, res) => {
  const { fullName, email, password, phone, address } = req.body;
  if (!fullName || !email || !password) throw new AppError(400, 'Vui lòng nhập họ tên, email và mật khẩu');
  if (password.length < 6) throw new AppError(400, 'Mật khẩu phải có ít nhất 6 ký tự');
  if (await User.findOne({ where: { email } })) throw new AppError(400, 'Email đã được sử dụng');

  const customerRole = await Role.findOne({ where: { name: ROLE_CUSTOMER } });
  const user = await User.create({
    fullName, email, phone, address,
    password: await bcrypt.hash(password, 10), // mã hoá mật khẩu trước khi lưu
    roleId: customerRole.id,
  });
  user.Role = customerRole;
  mail.sendWelcomeMail(user); // không await để phản hồi nhanh
  res.status(201).json(authResponse(user));
});

// Hàm chung kiểm tra email + mật khẩu
async function checkCredentials(email, password) {
  const user = await findWithSecret({ email });
  if (!user || !user.password || !(await bcrypt.compare(password, user.password))) {
    throw new AppError(400, 'Email hoặc mật khẩu không đúng');
  }
  if (!user.isActive) throw new AppError(403, 'Tài khoản đã bị khoá, vui lòng liên hệ quản trị viên');
  return user;
}

// POST /api/auth/login  (khách hàng)
const login = asyncHandler(async (req, res) => {
  const user = await checkCredentials(req.body.email, req.body.password);
  res.json(authResponse(user));
});

// POST /api/auth/admin-login  (chỉ tài khoản quản trị mới đăng nhập được)
const adminLogin = asyncHandler(async (req, res) => {
  const user = await checkCredentials(req.body.email, req.body.password);
  if (!hasPermission(user, null)) throw new AppError(403, 'Tài khoản không có quyền truy cập trang quản trị');
  res.json(authResponse(user));
});

// POST /api/auth/google  - frontend gửi credential (ID token) lấy từ Google
const googleLogin = asyncHandler(async (req, res) => {
  if (!config.googleClientId) throw new AppError(400, 'Server chưa cấu hình GOOGLE_CLIENT_ID');
  const { credential } = req.body;
  if (!credential) throw new AppError(400, 'Thiếu credential');

  // Xác minh token với Google -> lấy email, tên, ảnh đại diện
  const ticket = await googleClient.verifyIdToken({ idToken: credential, audience: config.googleClientId })
    .catch(() => { throw new AppError(400, 'Token Google không hợp lệ'); });
  const { sub: googleId, email, name, picture } = ticket.getPayload();

  let user = await User.findOne({ where: { [Op.or]: [{ googleId }, { email }] }, include: Role });
  if (!user) {
    // Lần đầu đăng nhập Google -> tự tạo tài khoản khách hàng
    const customerRole = await Role.findOne({ where: { name: ROLE_CUSTOMER } });
    user = await User.create({ fullName: name, email, googleId, avatar: picture, roleId: customerRole.id });
    user.Role = customerRole;
    mail.sendWelcomeMail(user);
  } else if (!user.googleId) {
    // Email đã đăng ký thường -> liên kết thêm Google
    await user.update({ googleId, avatar: user.avatar || picture });
  }
  if (!user.isActive) throw new AppError(403, 'Tài khoản đã bị khoá');
  res.json(authResponse(user));
});

// GET /api/auth/me
const me = asyncHandler(async (req, res) => {
  const user = await User.scope('withSecret').findByPk(req.user.id, { include: Role });
  res.json(toUserDTO(user));
});

// PUT /api/auth/profile
const updateProfile = asyncHandler(async (req, res) => {
  const { fullName, phone, address } = req.body;
  if (!fullName) throw new AppError(400, 'Họ tên không được để trống');
  await req.user.update({ fullName, phone, address });
  res.json(toUserDTO(req.user));
});

// PUT /api/auth/change-password
const changePassword = asyncHandler(async (req, res) => {
  const { oldPassword, newPassword } = req.body;
  if (!newPassword || newPassword.length < 6) throw new AppError(400, 'Mật khẩu mới phải có ít nhất 6 ký tự');
  const user = await User.scope('withSecret').findByPk(req.user.id);
  // Tài khoản Google chưa có mật khẩu thì được đặt mật khẩu lần đầu
  if (user.password && !(await bcrypt.compare(oldPassword || '', user.password))) {
    throw new AppError(400, 'Mật khẩu cũ không đúng');
  }
  await user.update({ password: await bcrypt.hash(newPassword, 10) });
  res.json({ message: 'Đổi mật khẩu thành công' });
});

// POST /api/auth/forgot-password  - gửi link đặt lại mật khẩu qua email
const forgotPassword = asyncHandler(async (req, res) => {
  const user = await User.findOne({ where: { email: req.body.email || '' } });
  if (user) {
    const token = crypto.randomBytes(32).toString('hex');
    await user.update({ resetToken: token, resetTokenExpires: new Date(Date.now() + 30 * 60 * 1000) });
    await mail.sendResetPasswordMail(user, token);
  }
  // Luôn trả về cùng 1 thông báo để không lộ email nào đã đăng ký
  res.json({ message: 'Nếu email tồn tại, chúng tôi đã gửi link đặt lại mật khẩu. Vui lòng kiểm tra hộp thư.' });
});

// POST /api/auth/reset-password
const resetPassword = asyncHandler(async (req, res) => {
  const { token, password } = req.body;
  if (!password || password.length < 6) throw new AppError(400, 'Mật khẩu phải có ít nhất 6 ký tự');
  const user = await User.scope('withSecret').findOne({
    where: { resetToken: token || '', resetTokenExpires: { [Op.gt]: new Date() } },
  });
  if (!user) throw new AppError(400, 'Link đặt lại mật khẩu không hợp lệ hoặc đã hết hạn');
  await user.update({ password: await bcrypt.hash(password, 10), resetToken: null, resetTokenExpires: null });
  res.json({ message: 'Đặt lại mật khẩu thành công, hãy đăng nhập lại' });
});

module.exports = {
  register, login, adminLogin, googleLogin, me, updateProfile, changePassword, forgotPassword, resetPassword, toUserDTO,
};
