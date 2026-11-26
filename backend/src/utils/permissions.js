// Danh sách quyền (permission) trong trang quản trị.
// Mỗi Role sẽ lưu một mảng các key bên dưới. Role "admin" luôn có toàn quyền.
const PERMISSIONS = {
  DASHBOARD: 'dashboard', // xem thống kê doanh thu
  PRODUCTS: 'products', // quản lý sản phẩm
  CATEGORIES: 'categories', // quản lý danh mục
  ORDERS: 'orders', // quản lý đơn hàng
  CUSTOMERS: 'customers', // quản lý khách hàng
  ACCOUNTS: 'accounts', // quản lý tài khoản quản trị
  ROLES: 'roles', // quản lý vai trò & phân quyền
  CONTACTS: 'contacts', // xem liên hệ khách gửi
};

const PERMISSION_LABELS = {
  dashboard: 'Thống kê doanh thu',
  products: 'Quản lý sản phẩm',
  categories: 'Quản lý danh mục',
  orders: 'Quản lý đơn hàng',
  customers: 'Quản lý khách hàng',
  accounts: 'Quản lý tài khoản quản trị',
  roles: 'Quản lý vai trò',
  contacts: 'Quản lý liên hệ',
};

// Tên các role đặc biệt
const ROLE_ADMIN = 'admin'; // toàn quyền, không thể xoá
const ROLE_CUSTOMER = 'customer'; // khách hàng, không vào được trang quản trị

module.exports = { PERMISSIONS, PERMISSION_LABELS, ROLE_ADMIN, ROLE_CUSTOMER };
