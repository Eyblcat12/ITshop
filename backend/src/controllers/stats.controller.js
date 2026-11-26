// Thống kê doanh thu theo ngày / tuần / tháng và số liệu tổng quan cho dashboard
const { Op, fn, col } = require('sequelize');
const {
  Order, OrderItem, Product, User, Role,
} = require('../models');
const { asyncHandler } = require('../utils/helpers');
const { ROLE_CUSTOMER } = require('../utils/permissions');

// Đơn được tính doanh thu: không bị huỷ và (đã giao/hoàn thành hoặc đã thanh toán online)
const REVENUE_WHERE = {
  status: { [Op.ne]: 'cancelled' },
  [Op.or]: [{ status: { [Op.in]: ['delivered', 'completed'] } }, { paymentStatus: 'paid' }],
};

// ---- Các hàm xử lý ngày theo giờ Việt Nam (UTC+7) ----
const VN_OFFSET = 7 * 60 * 60 * 1000;
const toVN = (d) => new Date(new Date(d).getTime() + VN_OFFSET); // dùng các hàm getUTC* để đọc giờ VN
const pad = (n) => String(n).padStart(2, '0');
const dayKey = (d) => { const v = toVN(d); return `${v.getUTCFullYear()}-${pad(v.getUTCMonth() + 1)}-${pad(v.getUTCDate())}`; };
const monthKey = (d) => { const v = toVN(d); return `${v.getUTCFullYear()}-${pad(v.getUTCMonth() + 1)}`; };
// Tuần bắt đầu từ thứ 2, key là ngày thứ 2 của tuần đó
const weekKey = (d) => {
  const v = toVN(d);
  const dow = (v.getUTCDay() + 6) % 7; // 0 = thứ 2
  const monday = new Date(Date.UTC(v.getUTCFullYear(), v.getUTCMonth(), v.getUTCDate() - dow));
  return `${monday.getUTCFullYear()}-${pad(monday.getUTCMonth() + 1)}-${pad(monday.getUTCDate())}`;
};
// Tạo ngày từ chuỗi yyyy-mm-dd theo giờ VN
const vnDate = (s, end = false) => new Date(`${s}T${end ? '23:59:59' : '00:00:00'}+07:00`);

/**
 * GET /api/admin/stats/revenue?type=day|week|month&from=yyyy-mm-dd&to=yyyy-mm-dd
 * Mặc định: 30 ngày / 12 tuần / 12 tháng gần nhất
 */
const revenue = asyncHandler(async (req, res) => {
  const type = ['day', 'week', 'month'].includes(req.query.type) ? req.query.type : 'day';
  const now = new Date();
  let from;
  if (req.query.from) {
    from = vnDate(req.query.from);
  } else if (type === 'day') {
    from = vnDate(dayKey(new Date(now.getTime() - 29 * 86400000))); // đầu ngày, 30 ngày gần nhất
  } else if (type === 'week') {
    from = vnDate(weekKey(new Date(now.getTime() - 11 * 7 * 86400000))); // thứ 2 của 12 tuần trước
  } else {
    const v = toVN(now);
    const first = new Date(Date.UTC(v.getUTCFullYear(), v.getUTCMonth() - 11, 1)); // ngày 1 của 12 tháng trước
    from = vnDate(`${first.getUTCFullYear()}-${pad(first.getUTCMonth() + 1)}-01`);
  }
  const to = req.query.to ? vnDate(req.query.to, true) : now;

  const keyOf = { day: dayKey, week: weekKey, month: monthKey }[type];

  // 1. Tạo sẵn tất cả các mốc thời gian (để ngày không có đơn vẫn hiện giá trị 0)
  const buckets = new Map();
  for (let d = new Date(from); d <= to; d = new Date(d.getTime() + 86400000)) {
    const k = keyOf(d);
    if (!buckets.has(k)) buckets.set(k, { period: k, revenue: 0, orders: 0 });
  }

  // 2. Lấy các đơn trong khoảng thời gian và cộng dồn vào từng mốc
  const orders = await Order.findAll({
    where: { ...REVENUE_WHERE, createdAt: { [Op.between]: [from, to] } },
    attributes: ['total', 'createdAt'],
    raw: true,
  });
  orders.forEach((o) => {
    const b = buckets.get(keyOf(o.createdAt));
    if (b) { b.revenue += o.total; b.orders += 1; }
  });

  const data = [...buckets.values()];
  res.json({
    type,
    from: dayKey(from),
    to: dayKey(to),
    data,
    totalRevenue: data.reduce((s, b) => s + b.revenue, 0),
    totalOrders: data.reduce((s, b) => s + b.orders, 0),
  });
});

// GET /api/admin/stats/overview  - số liệu tổng quan
const overview = asyncHandler(async (req, res) => {
  const startToday = vnDate(dayKey(new Date()));
  const v = toVN(new Date());
  const startMonth = vnDate(`${v.getUTCFullYear()}-${pad(v.getUTCMonth() + 1)}-01`);

  const [totalRevenue, todayRevenue, monthRevenue, totalOrders, pendingOrders, totalProducts, totalCustomers] = await Promise.all([
    Order.sum('total', { where: REVENUE_WHERE }),
    Order.sum('total', { where: { ...REVENUE_WHERE, createdAt: { [Op.gte]: startToday } } }),
    Order.sum('total', { where: { ...REVENUE_WHERE, createdAt: { [Op.gte]: startMonth } } }),
    Order.count(),
    Order.count({ where: { status: 'pending' } }),
    Product.count(),
    User.count({ include: [{ model: Role, where: { name: ROLE_CUSTOMER } }] }),
  ]);

  // Số đơn theo từng trạng thái
  const statusRows = await Order.findAll({ attributes: ['status', [fn('COUNT', col('id')), 'count']], group: ['status'], raw: true });

  // Top 5 sản phẩm bán chạy (theo đơn không bị huỷ)
  const topProducts = await OrderItem.findAll({
    attributes: ['productId', 'productName', [fn('SUM', col('quantity')), 'quantity']],
    include: [{ model: Order, attributes: [], where: { status: { [Op.ne]: 'cancelled' } } }],
    group: ['productId', 'productName'],
    order: [[fn('SUM', col('quantity')), 'DESC']],
    limit: 5,
    raw: true,
  });

  const recentOrders = await Order.findAll({ order: [['createdAt', 'DESC']], limit: 6 });

  res.json({
    totalRevenue: totalRevenue || 0,
    todayRevenue: todayRevenue || 0,
    monthRevenue: monthRevenue || 0,
    totalOrders,
    pendingOrders,
    totalProducts,
    totalCustomers,
    statusCounts: Object.fromEntries(statusRows.map((r) => [r.status, Number(r.count)])),
    topProducts: topProducts.map((p) => ({ productId: p.productId, productName: p.productName, quantity: Number(p.quantity) })),
    recentOrders,
  });
});

module.exports = { revenue, overview };
