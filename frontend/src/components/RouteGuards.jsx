// Chặn truy cập các trang cần đăng nhập / cần quyền quản trị
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Loading from './Loading';

// Trang khách hàng cần đăng nhập
export function RequireAuth() {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) return <Loading />;
  if (!user) return <Navigate to={`/login?redirect=${encodeURIComponent(location.pathname)}`} replace />;
  return <Outlet />;
}

// Trang quản trị: phải là tài khoản quản trị, và có quyền `permission` (nếu truyền vào)
export function RequireStaff({ permission, children }) {
  const { user, loading, can } = useAuth();
  if (loading) return <Loading />;
  if (!user || !user.isStaff) return <Navigate to="/admin/login" replace />;
  if (permission && !can(permission)) {
    return (
      <div className="alert alert-danger m-4">
        <i className="bi bi-shield-lock me-2" />
        Bạn không có quyền truy cập chức năng này.
      </div>
    );
  }
  return children;
}
