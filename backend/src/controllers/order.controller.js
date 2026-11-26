// Đơn hàng: đặt hàng (có/không tài khoản), lịch sử, huỷ đơn, tra cứu; quản trị đơn hàng
const crypto = require('crypto');
const { Op } = require('sequelize');
const config = require('../config');
const {
  sequelize, Order, OrderItem, Product, User, Payment, ORDER_STATUS,
} = require('../models');
const { AppError, asyncHandler, getPaging, pagedResult } = require('../utils/helpers');
const mail = require('../services/mail');
const { createPaymentForOrder, ensureGateway } = require('./payment.controller');

// Trạng thái kế tiếp hợp lệ của từng trạng thái (quy trình xử lý đơn)
const NEXT_STATUS = {
  pending: ['preparing', 'cancelled'],
  preparing: ['shipping', 'cancelled'],
  shipping: ['delivered', 'cancelled'],
  delivered: ['completed'],
  completed: [],
  cancelled: [],
};
// Khách chỉ được huỷ khi đơn chưa giao
const CUSTOMER_CANCELABLE = ['pending', 'preparing'];

// Sinh mã đơn: DH + yyMMdd + 4 ký tự ngẫu nhiên, vd DH241126A3F9
function generateCode() {
  const d = new Date();
  const p = (n) => String(n).padStart(2, '0');
  return `DH${String(d.getFullYear()).slice(-2)}${p(d.getMonth() + 1)}${p(d.getDate())}${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
}

const isPremium = (user) => Boolean(user && user.premiumUntil && new Date(user.premiumUntil) > new Date());

// POST /api/orders  - đặt hàng. Nếu đã đăng nhập thì đơn tự gắn với tài khoản (req.user từ optionalAuth)
const createOrder = asyncHandler(async (req, res) => {
  const {
    customerName, phone, email, address, note, paymentMethod = 'COD', items,
  } = req.body;

  // 1. Kiểm tra thông tin người nhận
  if (!customerName || !phone || !address) throw new AppError(400, 'Vui lòng nhập đầy đủ họ tên, số điện thoại, địa chỉ');
  if (!/^0\d{9,10}$/.test(phone)) throw new AppError(400, 'Số điện thoại không hợp lệ');
  if (!Array.isArray(items) || items.length === 0) throw new AppError(400, 'Giỏ hàng đang trống');
  if (!['COD', 'VNPAY'].includes(paymentMethod)) throw new AppError(400, 'Phương thức thanh toán không hợp lệ');
  if (paymentMethod === 'VNPAY') ensureGateway(); // kiểm tra trước khi tạo đơn

  // 2. Dùng transaction: tạo đơn + trừ tồn kho phải thành công cùng nhau, lỗi thì huỷ hết
  const result = await sequelize.transaction(async (t) => {
    let subtotal = 0;
    const orderItems = [];
    for (const item of items) {
      const quantity = parseInt(item.quantity, 10);
      if (!quantity || quantity < 1) throw new AppError(400, 'Số lượng không hợp lệ');
      // Khoá dòng sản phẩm (SELECT ... FOR UPDATE) để 2 người đặt cùng lúc không bị âm kho
      // eslint-disable-next-line no-await-in-loop
      const product = await Product.findByPk(item.productId, { transaction: t, lock: t.LOCK.UPDATE });
      if (!product || !product.isActive) throw new AppError(400, 'Có sản phẩm không còn kinh doanh');
      if (product.stock < quantity) throw new AppError(400, `"${product.name}" chỉ còn ${product.stock} sản phẩm`);

      // Giá lấy từ database, không tin giá do frontend gửi lên
      const price = product.salePrice || product.price;
      subtotal += price * quantity;
      orderItems.push({
        productId: product.id, productName: product.name, productImage: product.image, price, quantity,
      });
      // eslint-disable-next-line no-await-in-loop
      await product.update({ stock: product.stock - quantity, sold: product.sold + quantity }, { transaction: t });
    }

    // 3. Thành viên Premium được giảm giá
    const discount = isPremium(req.user) ? Math.round((subtotal * config.premium.discountPercent) / 100) : 0;

    const order = await Order.create({
      code: generateCode(),
      userId: req.user ? req.user.id : null,
      customerName, phone, address, note,
      email: email || (req.user && req.user.email) || null,
      subtotal, discount, total: subtotal - discount,
      paymentMethod,
      items: orderItems,
    }, { include: [{ model: OrderItem, as: 'items' }], transaction: t });
    return order;
  });

  mail.sendOrderMail(result, result.items);

  // 4. Nếu chọn VNPay thì tạo link thanh toán
  let paymentUrl = null;
  if (paymentMethod === 'VNPAY') paymentUrl = await createPaymentForOrder(result, req);

  res.status(201).json({ order: result, paymentUrl });
});

// Điều kiện lọc dùng cho danh sách đơn
function buildOrderFilter(query) {
  const where = {};
  if (query.status) where.status = query.status;
  if (query.paymentMethod) where.paymentMethod = query.paymentMethod;
  if (query.paymentStatus) where.paymentStatus = query.paymentStatus;
  if (query.q) {
    where[Op.or] = [
      { code: { [Op.like]: `%${query.q}%` } },
      { customerName: { [Op.like]: `%${query.q}%` } },
      { phone: { [Op.like]: `%${query.q}%` } },
    ];
  }
  if (query.from || query.to) {
    where.createdAt = {};
    if (query.from) where.createdAt[Op.gte] = new Date(`${query.from}T00:00:00+07:00`);
    if (query.to) where.createdAt[Op.lte] = new Date(`${query.to}T23:59:59+07:00`);
  }
  if (query.customerType === 'member') where.userId = { [Op.ne]: null };
  if (query.customerType === 'guest') where.userId = null;
  return where;
}
const ORDER_SORTS = ['createdAt', 'total', 'status', 'code'];

// GET /api/orders/my  - lịch sử mua hàng của khách đang đăng nhập
const myOrders = asyncHandler(async (req, res) => {
  const { page, limit, offset, sort, order } = getPaging(req.query, ORDER_SORTS);
  const where = { ...buildOrderFilter(req.query), userId: req.user.id };
  const result = await Order.findAndCountAll({
    where,
    include: [{ model: OrderItem, as: 'items' }],
    order: [[sort, order]],
    limit, offset,
    distinct: true, // đếm đúng số đơn khi có include
  });
  res.json(pagedResult(result, page, limit));
});

// GET /api/orders/my/:code
const myOrderDetail = asyncHandler(async (req, res) => {
  const order = await Order.findOne({
    where: { code: req.params.code, userId: req.user.id },
    include: [{ model: OrderItem, as: 'items' }],
  });
  if (!order) throw new AppError(404, 'Không tìm thấy đơn hàng');
  res.json(order);
});

// GET /api/orders/track?code=...&phone=...  - khách không có tài khoản tra cứu đơn
const trackOrder = asyncHandler(async (req, res) => {
  const order = await Order.findOne({
    where: { code: req.query.code || '', phone: req.query.phone || '' },
    include: [{ model: OrderItem, as: 'items' }],
  });
  if (!order) throw new AppError(404, 'Không tìm thấy đơn hàng với mã và số điện thoại này');
  res.json(order);
});

// Huỷ đơn: hoàn lại tồn kho
async function cancelAndRestock(order) {
  await sequelize.transaction(async (t) => {
    const items = await OrderItem.findAll({ where: { orderId: order.id }, transaction: t });
    for (const item of items) {
      if (item.productId) {
        // eslint-disable-next-line no-await-in-loop
        await Product.increment({ stock: item.quantity, sold: -item.quantity }, { where: { id: item.productId }, transaction: t });
      }
    }
    await order.update({ status: 'cancelled' }, { transaction: t });
  });
}

// PUT /api/orders/my/:code/cancel  - khách huỷ đơn (chỉ khi chưa giao)
const cancelMyOrder = asyncHandler(async (req, res) => {
  const order = await Order.findOne({ where: { code: req.params.code, userId: req.user.id } });
  if (!order) throw new AppError(404, 'Không tìm thấy đơn hàng');
  if (!CUSTOMER_CANCELABLE.includes(order.status)) throw new AppError(400, 'Đơn hàng đang giao hoặc đã hoàn tất, không thể huỷ');
  await cancelAndRestock(order);
  res.json({ message: 'Đã huỷ đơn hàng', order });
});

// ================== ADMIN ==================

// GET /api/admin/orders
const adminListOrders = asyncHandler(async (req, res) => {
  const { page, limit, offset, sort, order } = getPaging(req.query, ORDER_SORTS);
  const result = await Order.findAndCountAll({
    where: buildOrderFilter(req.query),
    include: [{ model: User, attributes: ['id', 'fullName', 'email'] }],
    order: [[sort, order]],
    limit, offset,
  });
  res.json(pagedResult(result, page, limit));
});

// GET /api/admin/orders/:id  - chi tiết đơn, kèm thông tin tài khoản khách nếu có
const adminGetOrder = asyncHandler(async (req, res) => {
  const order = await Order.findByPk(req.params.id, {
    include: [
      { model: OrderItem, as: 'items' },
      { model: User, attributes: ['id', 'fullName', 'email', 'phone', 'address', 'createdAt', 'premiumUntil'] },
      { model: Payment, attributes: ['txnRef', 'amount', 'status', 'bankCode', 'transactionNo', 'createdAt'] },
    ],
  });
  if (!order) throw new AppError(404, 'Không tìm thấy đơn hàng');
  res.json({ order, nextStatus: NEXT_STATUS[order.status] });
});

// PUT /api/admin/orders/:id/status  - cập nhật trạng thái đơn
const adminUpdateStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  if (!ORDER_STATUS.includes(status)) throw new AppError(400, 'Trạng thái không hợp lệ');
  const order = await Order.findByPk(req.params.id);
  if (!order) throw new AppError(404, 'Không tìm thấy đơn hàng');
  if (!NEXT_STATUS[order.status].includes(status)) {
    throw new AppError(400, `Không thể chuyển từ "${order.status}" sang "${status}"`);
  }
  if (status === 'cancelled') {
    await cancelAndRestock(order);
  } else {
    const data = { status };
    // Đơn COD hoàn thành nghĩa là đã thu tiền
    if (status === 'completed' && order.paymentMethod === 'COD') data.paymentStatus = 'paid';
    await order.update(data);
  }
  res.json({ message: 'Cập nhật trạng thái thành công', order, nextStatus: NEXT_STATUS[order.status] });
});

module.exports = {
  createOrder, myOrders, myOrderDetail, trackOrder, cancelMyOrder, adminListOrders, adminGetOrder, adminUpdateStatus,
};
