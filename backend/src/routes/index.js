// Khai báo toàn bộ API endpoint
const express = require('express');
const { requireAuth, optionalAuth, requirePermission } = require('../middlewares/auth');
const { upload } = require('../middlewares/upload');
const { PERMISSIONS: P } = require('../utils/permissions');

const auth = require('../controllers/auth.controller');
const product = require('../controllers/product.controller');
const category = require('../controllers/category.controller');
const order = require('../controllers/order.controller');
const payment = require('../controllers/payment.controller');
const user = require('../controllers/user.controller');
const role = require('../controllers/role.controller');
const stats = require('../controllers/stats.controller');
const contact = require('../controllers/contact.controller');

const router = express.Router();

// ---------- Xác thực ----------
router.post('/auth/register', auth.register);
router.post('/auth/login', auth.login);
router.post('/auth/admin-login', auth.adminLogin);
router.post('/auth/google', auth.googleLogin);
router.post('/auth/forgot-password', auth.forgotPassword);
router.post('/auth/reset-password', auth.resetPassword);
router.get('/auth/me', requireAuth, auth.me);
router.put('/auth/profile', requireAuth, auth.updateProfile);
router.put('/auth/change-password', requireAuth, auth.changePassword);

// ---------- Public: sản phẩm, danh mục, liên hệ ----------
router.get('/categories', category.listCategories);
router.get('/products', product.listProducts);
router.get('/products/brands', product.listBrands);
router.get('/products/:slugOrId', product.getProduct);
router.post('/contacts', contact.createContact);

// ---------- Đơn hàng phía khách ----------
router.post('/orders', optionalAuth, order.createOrder); // đặt hàng nhanh không cần đăng nhập
router.get('/orders/track', order.trackOrder);
router.get('/orders/my', requireAuth, order.myOrders);
router.get('/orders/my/:code', requireAuth, order.myOrderDetail);
router.put('/orders/my/:code/cancel', requireAuth, order.cancelMyOrder);

// ---------- Thanh toán ----------
router.get('/payments/premium-info', payment.premiumInfo);
router.post('/payments/premium', requireAuth, payment.createPremiumPayment);
router.post('/payments/order/:code', payment.payOrderAgain);
router.get('/payments/vnpay-return', payment.vnpayReturn);
router.get('/payments/vnpay-ipn', payment.vnpayIpn);
router.post('/payments/mock-confirm', payment.mockConfirm);

// ---------- ADMIN: tất cả route bên dưới đều phải đăng nhập ----------
const admin = express.Router();
admin.use(requireAuth);

admin.get('/stats/overview', requirePermission(P.DASHBOARD), stats.overview);
admin.get('/stats/revenue', requirePermission(P.DASHBOARD), stats.revenue);

admin.get('/products', requirePermission(P.PRODUCTS), product.adminListProducts);
admin.get('/products/:id', requirePermission(P.PRODUCTS), product.adminGetProduct);
admin.post('/products', requirePermission(P.PRODUCTS), upload.single('imageFile'), product.createProduct);
admin.put('/products/:id', requirePermission(P.PRODUCTS), upload.single('imageFile'), product.updateProduct);
admin.delete('/products/:id', requirePermission(P.PRODUCTS), product.deleteProduct);

admin.get('/categories', requirePermission(P.CATEGORIES), category.adminListCategories);
admin.post('/categories', requirePermission(P.CATEGORIES), category.createCategory);
admin.put('/categories/:id', requirePermission(P.CATEGORIES), category.updateCategory);
admin.delete('/categories/:id', requirePermission(P.CATEGORIES), category.deleteCategory);

admin.get('/orders', requirePermission(P.ORDERS), order.adminListOrders);
admin.get('/orders/:id', requirePermission(P.ORDERS), order.adminGetOrder);
admin.put('/orders/:id/status', requirePermission(P.ORDERS), order.adminUpdateStatus);

admin.get('/customers', requirePermission(P.CUSTOMERS), user.listCustomers);
admin.get('/customers/:id', requirePermission(P.CUSTOMERS), user.getCustomer);
admin.put('/customers/:id', requirePermission(P.CUSTOMERS), user.updateCustomer);

admin.get('/accounts', requirePermission(P.ACCOUNTS), user.listAccounts);
admin.post('/accounts', requirePermission(P.ACCOUNTS), user.createAccount);
admin.put('/accounts/:id', requirePermission(P.ACCOUNTS), user.updateAccount);
admin.put('/accounts/:id/password', requirePermission(P.ACCOUNTS), user.changeAccountPassword);
admin.delete('/accounts/:id', requirePermission(P.ACCOUNTS), user.deleteAccount);

admin.get('/permissions', requirePermission(), role.listPermissions);
admin.get('/roles', requirePermission(), role.listRoles); // mọi tài khoản quản trị xem được (để chọn role)
admin.post('/roles', requirePermission(P.ROLES), role.createRole);
admin.put('/roles/:id', requirePermission(P.ROLES), role.updateRole);
admin.delete('/roles/:id', requirePermission(P.ROLES), role.deleteRole);

admin.get('/contacts', requirePermission(P.CONTACTS), contact.listContacts);
admin.put('/contacts/:id/read', requirePermission(P.CONTACTS), contact.markRead);
admin.delete('/contacts/:id', requirePermission(P.CONTACTS), contact.deleteContact);

router.use('/admin', admin);

module.exports = router;
