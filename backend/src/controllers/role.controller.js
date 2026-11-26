// Quản lý vai trò (role) và phân quyền
const { Op, literal } = require('sequelize');
const { Role, User } = require('../models');
const { AppError, asyncHandler, getPaging, pagedResult } = require('../utils/helpers');
const { PERMISSIONS, PERMISSION_LABELS, ROLE_ADMIN, ROLE_CUSTOMER } = require('../utils/permissions');

const SYSTEM_ROLES = [ROLE_ADMIN, ROLE_CUSTOMER]; // không được đổi tên / xoá
const USER_COUNT = literal('(SELECT COUNT(*) FROM users u WHERE u.roleId = Role.id)');

// GET /api/admin/permissions  - danh sách quyền để hiển thị checkbox
const listPermissions = (req, res) => {
  res.json(Object.values(PERMISSIONS).map((key) => ({ key, label: PERMISSION_LABELS[key] })));
};

// GET /api/admin/roles
const listRoles = asyncHandler(async (req, res) => {
  const { page, limit, offset, sort, order } = getPaging(req.query, ['name', 'createdAt', 'userCount'], 'createdAt');
  const where = req.query.q ? { name: { [Op.like]: `%${req.query.q}%` } } : {};
  if (req.query.type === 'staff') where.name = { ...(where.name || {}), [Op.ne]: ROLE_CUSTOMER };
  const result = await Role.findAndCountAll({
    where,
    attributes: { include: [[USER_COUNT, 'userCount']] },
    order: [[sort === 'userCount' ? USER_COUNT : sort, order]],
    limit, offset,
  });
  res.json(pagedResult(result, page, limit));
});

// Chỉ giữ lại các quyền hợp lệ
function cleanPermissions(perms) {
  const valid = Object.values(PERMISSIONS);
  return Array.isArray(perms) ? [...new Set(perms.filter((p) => valid.includes(p)))] : [];
}

// POST /api/admin/roles
const createRole = asyncHandler(async (req, res) => {
  const name = (req.body.name || '').trim().toLowerCase();
  if (!/^[a-z0-9_-]{2,50}$/.test(name)) throw new AppError(400, 'Tên vai trò chỉ gồm chữ thường, số, gạch dưới (2-50 ký tự)');
  if (await Role.findOne({ where: { name } })) throw new AppError(400, 'Vai trò đã tồn tại');
  const role = await Role.create({ name, description: req.body.description, permissions: cleanPermissions(req.body.permissions) });
  res.status(201).json(role);
});

// PUT /api/admin/roles/:id
const updateRole = asyncHandler(async (req, res) => {
  const role = await Role.findByPk(req.params.id);
  if (!role) throw new AppError(404, 'Không tìm thấy vai trò');
  const data = { description: req.body.description };
  if (SYSTEM_ROLES.includes(role.name)) {
    // admin luôn toàn quyền, customer không có quyền quản trị -> chỉ cho sửa mô tả
  } else {
    const name = (req.body.name || '').trim().toLowerCase();
    if (!/^[a-z0-9_-]{2,50}$/.test(name)) throw new AppError(400, 'Tên vai trò không hợp lệ');
    if (await Role.findOne({ where: { name, id: { [Op.ne]: role.id } } })) throw new AppError(400, 'Tên vai trò đã tồn tại');
    if (SYSTEM_ROLES.includes(name)) throw new AppError(400, 'Không được dùng tên vai trò hệ thống');
    data.name = name;
    data.permissions = cleanPermissions(req.body.permissions);
  }
  await role.update(data);
  res.json(role);
});

// DELETE /api/admin/roles/:id
const deleteRole = asyncHandler(async (req, res) => {
  const role = await Role.findByPk(req.params.id);
  if (!role) throw new AppError(404, 'Không tìm thấy vai trò');
  if (SYSTEM_ROLES.includes(role.name)) throw new AppError(400, 'Không thể xoá vai trò hệ thống');
  const count = await User.count({ where: { roleId: role.id } });
  if (count > 0) throw new AppError(400, `Đang có ${count} tài khoản dùng vai trò này, không thể xoá`);
  await role.destroy();
  res.json({ message: 'Đã xoá vai trò' });
});

module.exports = { listPermissions, listRoles, createRole, updateRole, deleteRole };
