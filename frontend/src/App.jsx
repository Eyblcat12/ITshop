// Khai báo các route (đường dẫn) của website
import { Route, Routes } from 'react-router-dom';
import MainLayout from './components/MainLayout';
import AdminLayout from './components/admin/AdminLayout';
import { RequireAuth, RequireStaff } from './components/RouteGuards';

import Home from './pages/Home';
import About from './pages/About';
import Contact from './pages/Contact';
import Products from './pages/Products';
import ProductDetail from './pages/ProductDetail';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import OrderSuccess from './pages/OrderSuccess';
import TrackOrder from './pages/TrackOrder';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import Profile from './pages/Profile';
import MyOrders from './pages/MyOrders';
import MyOrderDetail from './pages/MyOrderDetail';
import Premium from './pages/Premium';
import PaymentMock from './pages/PaymentMock';
import PaymentResult from './pages/PaymentResult';
import NotFound from './pages/NotFound';
import Policy from './pages/Policy';

import AdminLogin from './pages/admin/AdminLogin';
import Dashboard from './pages/admin/Dashboard';
import AdminProducts from './pages/admin/Products';
import ProductForm from './pages/admin/ProductForm';
import AdminCategories from './pages/admin/Categories';
import AdminOrders from './pages/admin/Orders';
import AdminOrderDetail from './pages/admin/OrderDetail';
import AdminCustomers from './pages/admin/Customers';
import AdminCustomerDetail from './pages/admin/CustomerDetail';
import AdminAccounts from './pages/admin/Accounts';
import AdminRoles from './pages/admin/Roles';
import AdminContacts from './pages/admin/Contacts';
import AdminHome from './pages/admin/AdminHome';

export default function App() {
  return (
    <Routes>
      {/* ===== Trang khách hàng ===== */}
      <Route element={<MainLayout />}>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="/products" element={<Products />} />
        <Route path="/products/:slug" element={<ProductDetail />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/order-success/:code" element={<OrderSuccess />} />
        <Route path="/track-order" element={<TrackOrder />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/premium" element={<Premium />} />
        <Route path="/payment/mock" element={<PaymentMock />} />
        <Route path="/payment/result" element={<PaymentResult />} />
        <Route path="/privacy" element={<Policy type="privacy" />} />
        <Route path="/terms" element={<Policy type="terms" />} />
        {/* Cần đăng nhập */}
        <Route element={<RequireAuth />}>
          <Route path="/profile" element={<Profile />} />
          <Route path="/my-orders" element={<MyOrders />} />
          <Route path="/my-orders/:code" element={<MyOrderDetail />} />
        </Route>
        <Route path="*" element={<NotFound />} />
      </Route>

      {/* ===== Trang quản trị ===== */}
      <Route path="/admin/login" element={<AdminLogin />} />
      <Route path="/admin" element={<RequireStaff><AdminLayout /></RequireStaff>}>
        <Route index element={<AdminHome />} />
        <Route path="dashboard" element={<RequireStaff permission="dashboard"><Dashboard /></RequireStaff>} />
        <Route path="products" element={<RequireStaff permission="products"><AdminProducts /></RequireStaff>} />
        <Route path="products/new" element={<RequireStaff permission="products"><ProductForm /></RequireStaff>} />
        <Route path="products/:id" element={<RequireStaff permission="products"><ProductForm /></RequireStaff>} />
        <Route path="categories" element={<RequireStaff permission="categories"><AdminCategories /></RequireStaff>} />
        <Route path="orders" element={<RequireStaff permission="orders"><AdminOrders /></RequireStaff>} />
        <Route path="orders/:id" element={<RequireStaff permission="orders"><AdminOrderDetail /></RequireStaff>} />
        <Route path="customers" element={<RequireStaff permission="customers"><AdminCustomers /></RequireStaff>} />
        <Route path="customers/:id" element={<RequireStaff permission="customers"><AdminCustomerDetail /></RequireStaff>} />
        <Route path="accounts" element={<RequireStaff permission="accounts"><AdminAccounts /></RequireStaff>} />
        <Route path="roles" element={<RequireStaff permission="roles"><AdminRoles /></RequireStaff>} />
        <Route path="contacts" element={<RequireStaff permission="contacts"><AdminContacts /></RequireStaff>} />
      </Route>
    </Routes>
  );
}
