// Khung trang quản trị: sidebar (chỉ hiện menu mà tài khoản có quyền) + thanh trên cùng
import { useState } from 'react';
import {
  Link, NavLink, Outlet, useNavigate,
} from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

// permission: quyền cần có để thấy menu
export const ADMIN_MENU = [
  { to: '/admin/dashboard', icon: 'speedometer2', label: 'Thống kê', permission: 'dashboard' },
  { to: '/admin/orders', icon: 'receipt', label: 'Đơn hàng', permission: 'orders' },
  { to: '/admin/products', icon: 'box-seam', label: 'Sản phẩm', permission: 'products' },
  { to: '/admin/categories', icon: 'tags', label: 'Danh mục', permission: 'categories' },
  { to: '/admin/customers', icon: 'people', label: 'Khách hàng', permission: 'customers' },
  { to: '/admin/accounts', icon: 'person-badge', label: 'Tài khoản quản trị', permission: 'accounts' },
  { to: '/admin/roles', icon: 'shield-lock', label: 'Vai trò & phân quyền', permission: 'roles' },
  { to: '/admin/contacts', icon: 'envelope', label: 'Liên hệ', permission: 'contacts' },
];

export default function AdminLayout() {
  const { user, logout, can } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false); // sidebar trên mobile

  const handleLogout = () => {
    logout();
    navigate('/admin/login');
  };

  return (
    <div className="d-flex admin-wrapper">
      <aside className={`admin-sidebar p-3 ${open ? 'show' : ''}`}>
        <Link to="/admin" className="d-flex align-items-center text-white fs-5 fw-bold mb-4 px-2">
          <i className="bi bi-laptop me-2" />
          ITshop Admin
        </Link>
        <nav className="nav flex-column">
          {ADMIN_MENU.filter((m) => can(m.permission)).map((m) => (
            <NavLink key={m.to} to={m.to} className="nav-link" onClick={() => setOpen(false)}>
              <i className={`bi bi-${m.icon} me-2`} />
              {m.label}
            </NavLink>
          ))}
          <hr className="border-secondary" />
          <Link to="/" className="nav-link"><i className="bi bi-shop me-2" />Xem website</Link>
        </nav>
      </aside>

      <div className="flex-grow-1 admin-content">
        <header className="bg-white border-bottom px-3 py-2 d-flex align-items-center sticky-top">
          <button type="button" className="btn btn-light d-lg-none me-2" onClick={() => setOpen(!open)}><i className="bi bi-list" /></button>
          <div className="ms-auto d-flex align-items-center gap-3">
            <div className="text-end lh-sm">
              <div className="fw-semibold small">{user.fullName}</div>
              <div className="text-secondary" style={{ fontSize: 12 }}>{user.role}</div>
            </div>
            <button type="button" className="btn btn-sm btn-outline-danger" onClick={handleLogout}><i className="bi bi-box-arrow-right me-1" />Đăng xuất</button>
          </div>
        </header>
        <div className="p-3 p-md-4">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
