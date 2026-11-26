// Định nghĩa toàn bộ bảng (model) và quan hệ giữa các bảng
const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

// ---------- Bảng roles: vai trò người dùng ----------
const Role = sequelize.define('Role', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  name: { type: DataTypes.STRING(50), allowNull: false, unique: true }, // vd: admin, staff, customer
  description: { type: DataTypes.STRING(255) },
  // Mảng các quyền, vd: ["products","orders"]
  permissions: { type: DataTypes.JSON, allowNull: false, defaultValue: [] },
}, { tableName: 'roles' });

// ---------- Bảng users: cả khách hàng và tài khoản quản trị ----------
const User = sequelize.define('User', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  fullName: { type: DataTypes.STRING(100), allowNull: false },
  email: { type: DataTypes.STRING(150), allowNull: false, unique: true },
  password: { type: DataTypes.STRING(255) }, // null nếu đăng nhập bằng Google
  phone: { type: DataTypes.STRING(20) },
  address: { type: DataTypes.STRING(255) },
  avatar: { type: DataTypes.STRING(500) },
  googleId: { type: DataTypes.STRING(100) },
  isActive: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true }, // false = bị khoá
  premiumUntil: { type: DataTypes.DATE }, // ngày hết hạn gói Premium
  resetToken: { type: DataTypes.STRING(100) }, // token quên mật khẩu
  resetTokenExpires: { type: DataTypes.DATE },
}, {
  tableName: 'users',
  // Mặc định không trả về các cột nhạy cảm
  defaultScope: { attributes: { exclude: ['password', 'resetToken', 'resetTokenExpires'] } },
  scopes: { withSecret: { attributes: { include: ['password', 'resetToken', 'resetTokenExpires'] } } },
});

// ---------- Bảng categories: danh mục sản phẩm ----------
const Category = sequelize.define('Category', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  name: { type: DataTypes.STRING(100), allowNull: false, unique: true },
  slug: { type: DataTypes.STRING(120), allowNull: false, unique: true },
  description: { type: DataTypes.TEXT },
  icon: { type: DataTypes.STRING(50) }, // tên icon bootstrap-icons
}, { tableName: 'categories' });

// ---------- Bảng products: sản phẩm ----------
const Product = sequelize.define('Product', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  name: { type: DataTypes.STRING(200), allowNull: false },
  slug: { type: DataTypes.STRING(220), allowNull: false, unique: true },
  brand: { type: DataTypes.STRING(100) },
  price: { type: DataTypes.INTEGER, allowNull: false }, // giá bán (VNĐ)
  salePrice: { type: DataTypes.INTEGER }, // giá khuyến mãi, null nếu không giảm
  stock: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
  image: { type: DataTypes.STRING(500) },
  description: { type: DataTypes.TEXT },
  isActive: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true }, // ẩn/hiện
  sold: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 }, // số lượng đã bán
}, { tableName: 'products' });

// ---------- Bảng orders: đơn hàng ----------
const ORDER_STATUS = ['pending', 'preparing', 'shipping', 'delivered', 'completed', 'cancelled'];
const Order = sequelize.define('Order', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  code: { type: DataTypes.STRING(20), allowNull: false, unique: true }, // mã đơn hiển thị, vd: DH2411260001
  customerName: { type: DataTypes.STRING(100), allowNull: false },
  phone: { type: DataTypes.STRING(20), allowNull: false },
  email: { type: DataTypes.STRING(150) },
  address: { type: DataTypes.STRING(255), allowNull: false },
  note: { type: DataTypes.STRING(500) },
  subtotal: { type: DataTypes.INTEGER, allowNull: false }, // tổng tiền hàng
  discount: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 }, // giảm giá Premium
  total: { type: DataTypes.INTEGER, allowNull: false }, // khách phải trả
  status: { type: DataTypes.ENUM(...ORDER_STATUS), allowNull: false, defaultValue: 'pending' },
  paymentMethod: { type: DataTypes.ENUM('COD', 'VNPAY'), allowNull: false, defaultValue: 'COD' },
  paymentStatus: { type: DataTypes.ENUM('unpaid', 'paid', 'failed'), allowNull: false, defaultValue: 'unpaid' },
}, { tableName: 'orders' });

// ---------- Bảng order_items: chi tiết đơn hàng ----------
const OrderItem = sequelize.define('OrderItem', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  productName: { type: DataTypes.STRING(200), allowNull: false }, // lưu lại tên lúc mua
  productImage: { type: DataTypes.STRING(500) },
  price: { type: DataTypes.INTEGER, allowNull: false }, // đơn giá lúc mua
  quantity: { type: DataTypes.INTEGER, allowNull: false },
}, { tableName: 'order_items', timestamps: false });

// ---------- Bảng payments: lịch sử thanh toán (Premium / đơn hàng qua VNPay) ----------
const Payment = sequelize.define('Payment', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  type: { type: DataTypes.ENUM('premium', 'order'), allowNull: false },
  txnRef: { type: DataTypes.STRING(50), allowNull: false, unique: true }, // mã giao dịch gửi sang VNPay
  amount: { type: DataTypes.INTEGER, allowNull: false },
  status: { type: DataTypes.ENUM('pending', 'success', 'failed'), allowNull: false, defaultValue: 'pending' },
  bankCode: { type: DataTypes.STRING(20) },
  transactionNo: { type: DataTypes.STRING(50) }, // mã giao dịch phía VNPay trả về
}, { tableName: 'payments' });

// ---------- Bảng contacts: liên hệ từ khách ----------
const Contact = sequelize.define('Contact', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  name: { type: DataTypes.STRING(100), allowNull: false },
  email: { type: DataTypes.STRING(150), allowNull: false },
  phone: { type: DataTypes.STRING(20) },
  subject: { type: DataTypes.STRING(200) },
  message: { type: DataTypes.TEXT, allowNull: false },
  isRead: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false },
}, { tableName: 'contacts' });

// ================= Quan hệ giữa các bảng =================
Role.hasMany(User, { foreignKey: 'roleId' });
User.belongsTo(Role, { foreignKey: 'roleId' });

Category.hasMany(Product, { foreignKey: 'categoryId' });
Product.belongsTo(Category, { foreignKey: 'categoryId' });

User.hasMany(Order, { foreignKey: 'userId' }); // userId null = khách đặt nhanh không cần tài khoản
Order.belongsTo(User, { foreignKey: 'userId' });

Order.hasMany(OrderItem, { foreignKey: 'orderId', as: 'items', onDelete: 'CASCADE' });
OrderItem.belongsTo(Order, { foreignKey: 'orderId' });

Product.hasMany(OrderItem, { foreignKey: 'productId' });
OrderItem.belongsTo(Product, { foreignKey: 'productId' });

User.hasMany(Payment, { foreignKey: 'userId' });
Payment.belongsTo(User, { foreignKey: 'userId' });
Order.hasMany(Payment, { foreignKey: 'orderId' });
Payment.belongsTo(Order, { foreignKey: 'orderId' });

module.exports = {
  sequelize, Role, User, Category, Product, Order, OrderItem, Payment, Contact, ORDER_STATUS,
};
