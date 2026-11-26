// Thanh toán: nâng cấp Premium và thanh toán đơn hàng qua VNPay.
// Nếu chưa cấu hình VNPay (VNP_TMN_CODE, VNP_HASH_SECRET) thì dùng trang thanh toán giả lập
// để vẫn demo được toàn bộ luồng.
const crypto = require('crypto');
const config = require('../config');
const { Payment, User, Order } = require('../models');
const vnpay = require('../services/vnpay');
const mail = require('../services/mail');
const { AppError, asyncHandler } = require('../utils/helpers');

const newTxnRef = (prefix) => `${prefix}${Date.now()}${crypto.randomBytes(2).toString('hex')}`;
const clientIp = (req) => (req.headers['x-forwarded-for'] || req.socket.remoteAddress || '127.0.0.1').split(',')[0].replace('::ffff:', '');

// Cổng thanh toán đang dùng: vnpay (thật), mock (giả lập, chỉ khi chạy local) hoặc none (chưa có)
const gateway = () => {
  if (vnpay.isConfigured()) return 'vnpay';
  return config.allowMockPayment ? 'mock' : 'none';
};
const ensureGateway = () => {
  if (gateway() === 'none') throw new AppError(400, 'Thanh toán online đang tạm ngưng, vui lòng chọn thanh toán khi nhận hàng (COD)');
};

// Tạo URL thanh toán: VNPay thật hoặc trang giả lập
function buildPaymentUrl(payment, orderInfo, req) {
  if (vnpay.isConfigured()) {
    return vnpay.createPaymentUrl({
      txnRef: payment.txnRef, amount: payment.amount, orderInfo, ipAddr: clientIp(req),
    });
  }
  const params = new URLSearchParams({ txnRef: payment.txnRef, amount: payment.amount, info: orderInfo });
  return `${config.clientUrl}/payment/mock?${params}`;
}

// Dùng trong order.controller khi khách chọn VNPay
async function createPaymentForOrder(order, req) {
  const payment = await Payment.create({
    type: 'order', txnRef: newTxnRef('OD'), amount: order.total, orderId: order.id, userId: order.userId,
  });
  return buildPaymentUrl(payment, `Thanh toan don hang ${order.code}`, req);
}

// Xử lý khi giao dịch thành công/thất bại -> cập nhật Premium hoặc đơn hàng
async function applyPaymentResult(payment, success, extra = {}) {
  if (payment.status !== 'pending') return payment; // đã xử lý rồi, tránh cộng Premium 2 lần
  await payment.update({ status: success ? 'success' : 'failed', ...extra });

  if (payment.type === 'premium' && success) {
    const user = await User.findByPk(payment.userId);
    // Cộng dồn thời hạn nếu đang còn Premium
    const start = user.premiumUntil && new Date(user.premiumUntil) > new Date() ? new Date(user.premiumUntil) : new Date();
    start.setDate(start.getDate() + config.premium.days);
    await user.update({ premiumUntil: start });
    mail.sendPremiumMail(user);
  }
  if (payment.type === 'order') {
    await Order.update({ paymentStatus: success ? 'paid' : 'failed' }, { where: { id: payment.orderId } });
  }
  return payment;
}

// Trang frontend hiển thị kết quả
async function resultUrl(payment, success) {
  const params = new URLSearchParams({ status: success ? 'success' : 'failed', type: payment.type });
  if (payment.type === 'order') {
    const order = await Order.findByPk(payment.orderId);
    if (order) params.set('code', order.code);
  }
  return `${config.clientUrl}/payment/result?${params}`;
}

// GET /api/payments/premium-info
const premiumInfo = (req, res) => res.json({
  price: config.premium.price,
  days: config.premium.days,
  discountPercent: config.premium.discountPercent,
  gateway: gateway(),
});

// POST /api/payments/premium  - tạo giao dịch nâng cấp Premium
const createPremiumPayment = asyncHandler(async (req, res) => {
  ensureGateway();
  const payment = await Payment.create({
    type: 'premium', txnRef: newTxnRef('PR'), amount: config.premium.price, userId: req.user.id,
  });
  res.json({ paymentUrl: buildPaymentUrl(payment, `Nang cap Premium ${config.premium.days} ngay`, req) });
});

// POST /api/payments/order/:code  - thanh toán lại đơn hàng VNPay chưa thanh toán
const payOrderAgain = asyncHandler(async (req, res) => {
  const order = await Order.findOne({ where: { code: req.params.code } });
  if (!order) throw new AppError(404, 'Không tìm thấy đơn hàng');
  if (order.paymentMethod !== 'VNPAY' || order.paymentStatus === 'paid' || order.status === 'cancelled') {
    throw new AppError(400, 'Đơn hàng không cần thanh toán');
  }
  ensureGateway();
  res.json({ paymentUrl: await createPaymentForOrder(order, req) });
});

// GET /api/payments/vnpay-return  - VNPay chuyển trình duyệt của khách về đây
const vnpayReturn = asyncHandler(async (req, res) => {
  const payment = await Payment.findOne({ where: { txnRef: req.query.vnp_TxnRef || '' } });
  if (!payment || !vnpay.verifyReturn(req.query)) {
    return res.redirect(`${config.clientUrl}/payment/result?status=invalid`);
  }
  // Kiểm tra số tiền khớp với giao dịch đã tạo
  const amountOk = Number(req.query.vnp_Amount) === payment.amount * 100;
  const success = amountOk && req.query.vnp_ResponseCode === '00' && req.query.vnp_TransactionStatus === '00';
  await applyPaymentResult(payment, success, {
    bankCode: req.query.vnp_BankCode, transactionNo: req.query.vnp_TransactionNo,
  });
  res.redirect(await resultUrl(payment, payment.status === 'success'));
});

// GET /api/payments/vnpay-ipn  - VNPay gọi server-to-server (cần domain public khi deploy)
const vnpayIpn = asyncHandler(async (req, res) => {
  if (!vnpay.verifyReturn(req.query)) return res.json({ RspCode: '97', Message: 'Invalid signature' });
  const payment = await Payment.findOne({ where: { txnRef: req.query.vnp_TxnRef || '' } });
  if (!payment) return res.json({ RspCode: '01', Message: 'Order not found' });
  if (Number(req.query.vnp_Amount) !== payment.amount * 100) return res.json({ RspCode: '04', Message: 'Invalid amount' });
  if (payment.status !== 'pending') return res.json({ RspCode: '02', Message: 'Order already confirmed' });
  const success = req.query.vnp_ResponseCode === '00' && req.query.vnp_TransactionStatus === '00';
  await applyPaymentResult(payment, success, { bankCode: req.query.vnp_BankCode, transactionNo: req.query.vnp_TransactionNo });
  res.json({ RspCode: '00', Message: 'Confirm Success' });
});

// POST /api/payments/mock-confirm  - chỉ dùng khi chưa cấu hình VNPay
const mockConfirm = asyncHandler(async (req, res) => {
  if (gateway() !== 'mock') throw new AppError(403, 'Thanh toán giả lập không được phép trên hệ thống này');
  const payment = await Payment.findOne({ where: { txnRef: req.body.txnRef || '' } });
  if (!payment) throw new AppError(404, 'Không tìm thấy giao dịch');
  await applyPaymentResult(payment, Boolean(req.body.success), { bankCode: 'MOCK', transactionNo: `MOCK${Date.now()}` });
  res.json({ redirect: (await resultUrl(payment, payment.status === 'success')).replace(config.clientUrl, '') });
});

module.exports = {
  gateway,
  ensureGateway,
  createPaymentForOrder, premiumInfo, createPremiumPayment, payOrderAgain, vnpayReturn, vnpayIpn, mockConfirm,
};
