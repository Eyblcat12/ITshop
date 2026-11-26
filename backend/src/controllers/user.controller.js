// Quản trị người dùng: khách hàng (xem, cập nhật, khoá/mở khoá) và tài khoản quản trị (thêm/sửa/xoá/đổi mật khẩu)
const bcrypt = require('bcryptjs');
const { Op, literal } = require('sequelize');
const { User, Role, Order } = require('../models');
const { AppError, asyncHandler, getPaging, pagedResult } = require('../utils/helpers');
const { ROLE_ADMIN, ROLE_CUSTOMER } = require('../utils/permissions');

// Số đơn và tổng chi tiêu của khách (subquery)
const ORDER_COUNT = literal('(SELECT COUNT(*) FROM orders o WHERE o.userId = User.id)');
const TOTAL_SPENT = literal("(SELECT COALESCE(SUM(o.total),0) FROM orders o WHERE o.userId = User.id AND o.status <> 'cancelled')");

function searchCondition(q) {
  if (!q) return {};
  return {
    [Op.or]: [
      { fullName: { [Op.like]: `%${q}%` } },
      { email: { [Op.like]: `%${q}%` } },
      { phone: { [Op.like]: `%${q}%` } },
    ],
  };
}

// ================== KHÁCH HÀNG ==================

// GET /api/admin/customers
const listCustomers = asyncHandler(async (req, res) => {
  const { page, limit, offset, sort, order } = getPaging(req.query, ['createdAt', 'fullName', 'email', 'orderCount', 'totalSpent']);
  const where = { ...searchCondition(req.query.q) };
  if (req.query.isActive === 'true' || req.query.isActive === 'false') where.isActive = req.query.isActive === 'true';
  if (req.query.premium === 'yes') where.premiumUntil = { [Op.gt]: new Date() };
  if (req.query.premium === 'no') where[Op.and] = [{ [Op.or]: [{ premiumUntil: null }, { premiumUntil: { [Op.lte]: new Date() } }] }];
  if (req.query.loginType === 'google') where.googleId = { [Op.ne]: null };

  const sortMap = { orderCount: ORDER_COUNT, totalSpent: TOTAL_SPENT };
  const result = await User.findAndCountAll({
    where,
    include: [{ model: Role, where: { name: ROLE_CUSTOMER }, attributes: [] }],
    attributes: { include: [[ORDER_COUNT, 'orderCount'], [TOTAL_SPENT, 'totalSpent']] },
    order: [[sortMap[sort] || sort, order]],
    limit, offset,
  });
  res.json(pagedResult(result, page, limit));
});

// GET /api/admin/customers/:id  - thông tin + 10 đơn gần nhất
const getCustomer = asyncHandler(async (req, res) => {
  const user = await User.findByPk(req.params.id, {
    include: [{ model: Role, where: { name: ROLE_CUSTOMER } }],
    attributes: { include: [[ORDER_COUNT, 'orderCount'], [TOTAL_SPENT, 'totalSpent']] },
  });
  if (!user) throw new AppError(404, 'Không tìm thấy khách hàng');
  const orders = await Order.findAll({ where: { userId: user.id }, order: [['createdAt', 'DESC']], limit: 10 });
  res.json({ user, orders });
});

// PUT /api/admin/customers/:id  - cập nhật thông tin / khoá / mở khoá
const updateCustomer = asyncHandler(async (req, res) => {
  const user = await User.findByPk(req.params.id, { include: [{ model: Role, where: { name: ROLE_CUSTOMER } }] });
  if (!user) throw new AppError(404, 'Không tìm thấy khách hàng');
  const { fullName, phone, address, isActive } = req.body;
  const data = {};
  if (fullName !== undefined) {
    if (!fullName.trim()) throw new AppError(400, 'Họ tên không được để trống');
    data.fullName = fullName.trim();
  }
  if (phone !== undefined) data.phone = phone;
  if (address !== undefined) data.address = address;
  if (isActive !== undefined) data.isActive = Boolean(isActive);
  await user.update(data);
  res.json({ message: 'Cập nhật thành công', user });
});

// ================== TÀI KHOẢN QUẢN TRỊ ==================

// GET /api/admin/accounts
const listAccounts = asyncHandler(async (req, res) => {
  const { page, limit, offset, sort, order } = getPaging(req.query, ['createdAt', 'fullName', 'email']);
  const where = { ...searchCondition(req.query.q) };
  if (req.query.isActive === 'true' || req.query.isActive === 'false') where.isActive = req.query.isActive === 'true';
  const roleWhere = { name: { [Op.ne]: ROLE_CUSTOMER } };
  if (req.query.roleId) roleWhere.id = req.query.roleId;
  const result = await User.findAndCountAll({
    where,
    include: [{ model: Role, where: roleWhere, attributes: ['id', 'name', 'description'] }],
    order: [[sort, order]],
    limit, offset,
  });
  res.json(pagedResult(result, page, limit));
});

// Kiểm tra role được chọn có phải role quản trị không
async function getStaffRole(roleId) {
  const role = await Role.findByPk(roleId);
  if (!role || role.name === ROLE_CUSTOMER) throw new AppError(400, 'Vai trò không hợp lệ');
  return role;
}

// Đảm bảo luôn còn ít nhất 1 admin đang hoạt động
async function ensureNotLastAdmin(user) {
  if (user.Role.name !== ROLE_ADMIN) return;
  const count = await User.count({ where: { isActive: true }, include: [{ model: Role, where: { name: ROLE_ADMIN } }] });
  if (count <= 1) throw new AppError(400, 'Phải còn ít nhất 1 tài khoản admin đang hoạt động');
}

// POST /api/admin/accounts
const createAccount = asyncHandler(async (req, res) => {
  const { fullName, email, password, phone, roleId } = req.body;
  if (!fullName || !email || !password) throw new AppError(400, 'Vui lòng nhập họ tên, email, mật khẩu');
  if (password.length < 6) throw new AppError(400, 'Mật khẩu phải có ít nhất 6 ký tự');
  if (await User.findOne({ where: { email } })) throw new AppError(400, 'Email đã được sử dụng');
  const role = await getStaffRole(roleId);
  const user = await User.create({
    fullName, email, phone, roleId: role.id, password: await bcrypt.hash(password, 10),
  });
  res.status(201).json(user);
});

async function findAccount(id) {
  const user = await User.findByPk(id, { include: [{ model: Role, where: { name: { [Op.ne]: ROLE_CUSTOMER } } }] });
  if (!user) throw new AppError(404, 'Không tìm thấy tài khoản');
  return user;
}

// PUT /api/admin/accounts/:id
const updateAccount = asyncHandler(async (req, res) => {
  const user = await findAccount(req.params.id);
  const { fullName, phone, roleId, isActive } = req.body;
  const isSelf = user.id === req.user.id;
  const data = { fullName, phone };
  if (!fullName) throw new AppError(400, 'Họ tên không được để trống');

  if (roleId && Number(roleId) !== user.roleId) {
    if (isSelf) throw new AppError(400, 'Không thể tự đổi vai trò của chính mình');
    await ensureNotLastAdmin(user);
    data.roleId = (await getStaffRole(roleId)).id;
  }
  if (isActive !== undefined && Boolean(isActive) !== user.isActive) {
    if (isSelf) throw new AppError(400, 'Không thể tự khoá tài khoản của chính mình');
    if (!isActive) await ensureNotLastAdmin(user);
    data.isActive = Boolean(isActive);
  }
  await user.update(data);
  res.json({ message: 'Cập nhật thành công', user });
});

// PUT /api/admin/accounts/:id/password
const changeAccountPassword = asyncHandler(async (req, res) => {
  const user = await findAccount(req.params.id);
  const { password } = req.body;
  if (!password || password.length < 6) throw new AppError(400, 'Mật khẩu phải có ít nhất 6 ký tự');
  await user.update({ password: await bcrypt.hash(password, 10) });
  res.json({ message: 'Đổi mật khẩu thành công' });
});

// DELETE /api/admin/accounts/:id
const deleteAccount = asyncHandler(async (req, res) => {
  const user = await findAccount(req.params.id);
  if (user.id === req.user.id) throw new AppError(400, 'Không thể xoá tài khoản đang đăng nhập');
  await ensureNotLastAdmin(user);
  await user.destroy();
  res.json({ message: 'Đã xoá tài khoản' });
});

module.exports = {
  listCustomers, getCustomer, updateCustomer, listAccounts, createAccount, updateAccount, changeAccountPassword, deleteAccount,
};
