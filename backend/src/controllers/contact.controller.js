// Liên hệ: khách gửi form, admin xem / đánh dấu đã đọc / xoá
const { Op } = require('sequelize');
const { Contact } = require('../models');
const { AppError, asyncHandler, getPaging, pagedResult } = require('../utils/helpers');
const mail = require('../services/mail');

// POST /api/contacts
const createContact = asyncHandler(async (req, res) => {
  const {
    name, email, phone, subject, message,
  } = req.body;
  if (!name || !email || !message) throw new AppError(400, 'Vui lòng nhập họ tên, email và nội dung');
  if (!/^\S+@\S+\.\S+$/.test(email)) throw new AppError(400, 'Email không hợp lệ');
  const contact = await Contact.create({
    name, email, phone, subject, message,
  });
  mail.sendContactReceivedMail(contact); // gửi mail xác nhận cho khách
  res.status(201).json({ message: 'Gửi liên hệ thành công, chúng tôi sẽ phản hồi sớm nhất!' });
});

// GET /api/admin/contacts
const listContacts = asyncHandler(async (req, res) => {
  const { page, limit, offset, sort, order } = getPaging(req.query, ['createdAt', 'name']);
  const where = {};
  if (req.query.q) {
    where[Op.or] = ['name', 'email', 'subject', 'message'].map((f) => ({ [f]: { [Op.like]: `%${req.query.q}%` } }));
  }
  if (req.query.isRead === 'true' || req.query.isRead === 'false') where.isRead = req.query.isRead === 'true';
  const result = await Contact.findAndCountAll({
    where, order: [[sort, order]], limit, offset,
  });
  res.json(pagedResult(result, page, limit));
});

// PUT /api/admin/contacts/:id/read
const markRead = asyncHandler(async (req, res) => {
  const contact = await Contact.findByPk(req.params.id);
  if (!contact) throw new AppError(404, 'Không tìm thấy liên hệ');
  await contact.update({ isRead: req.body.isRead !== false });
  res.json(contact);
});

// DELETE /api/admin/contacts/:id
const deleteContact = asyncHandler(async (req, res) => {
  const count = await Contact.destroy({ where: { id: req.params.id } });
  if (!count) throw new AppError(404, 'Không tìm thấy liên hệ');
  res.json({ message: 'Đã xoá liên hệ' });
});

module.exports = {
  createContact, listContacts, markRead, deleteContact,
};
