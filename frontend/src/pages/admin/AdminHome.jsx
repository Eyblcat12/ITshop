// Vào /admin -> chuyển tới trang đầu tiên mà tài khoản có quyền
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { ADMIN_MENU } from '../../components/admin/AdminLayout';

export default function AdminHome() {
  const { can } = useAuth();
  const first = ADMIN_MENU.find((m) => can(m.permission));
  if (!first) return <div className="alert alert-warning">Tài khoản chưa được cấp quyền nào.</div>;
  return <Navigate to={first.to} replace />;
}
