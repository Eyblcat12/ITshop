// Thông tin chi tiết khách hàng + các đơn hàng gần đây
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../../api/client';
import Loading from '../../components/Loading';
import { StatusBadge } from '../../components/OrderView';
import { formatDate, formatVND } from '../../utils/format';

export default function AdminCustomerDetail() {
  const { id } = useParams();
  const [data, setData] = useState(null);

  useEffect(() => { api.get(`/admin/customers/${id}`).then((r) => setData(r.data)); }, [id]);
  if (!data) return <Loading />;
  const { user, orders } = data;
  const premium = user.premiumUntil && new Date(user.premiumUntil) > new Date();

  return (
    <>
      <Link to="/admin/customers" className="small"><i className="bi bi-arrow-left" /> Danh sách khách hàng</Link>
      <h4 className="fw-bold mb-3">{user.fullName}</h4>
      <div className="row g-3">
        <div className="col-lg-4">
          <div className="card border-0 shadow-sm">
            <div className="card-body">
              <dl className="row small mb-0">
                <dt className="col-5">Email</dt><dd className="col-7">{user.email}</dd>
                <dt className="col-5">SĐT</dt><dd className="col-7">{user.phone || '-'}</dd>
                <dt className="col-5">Địa chỉ</dt><dd className="col-7">{user.address || '-'}</dd>
                <dt className="col-5">Đăng nhập</dt><dd className="col-7">{user.googleId ? 'Google' : 'Email / mật khẩu'}</dd>
                <dt className="col-5">Ngày đăng ký</dt><dd className="col-7">{formatDate(user.createdAt)}</dd>
                <dt className="col-5">Trạng thái</dt><dd className="col-7">{user.isActive ? <span className="badge bg-success">Hoạt động</span> : <span className="badge bg-danger">Đã khoá</span>}</dd>
                <dt className="col-5">Gói</dt><dd className="col-7">{premium ? <span className="badge bg-warning text-dark">Premium đến {formatDate(user.premiumUntil, false)}</span> : 'Thường'}</dd>
                <dt className="col-5">Số đơn</dt><dd className="col-7">{user.orderCount}</dd>
                <dt className="col-5">Tổng chi tiêu</dt><dd className="col-7 fw-bold text-danger">{formatVND(user.totalSpent)}</dd>
              </dl>
            </div>
          </div>
        </div>
        <div className="col-lg-8">
          <div className="card border-0 shadow-sm">
            <div className="card-body">
              <h6 className="fw-bold">10 đơn hàng gần nhất</h6>
              <table className="table table-sm align-middle mb-0">
                <thead><tr><th>Mã đơn</th><th>Ngày đặt</th><th className="text-end">Tổng tiền</th><th>Trạng thái</th></tr></thead>
                <tbody>
                  {orders.map((o) => (
                    <tr key={o.id}>
                      <td><Link to={`/admin/orders/${o.id}`}>{o.code}</Link></td>
                      <td className="small">{formatDate(o.createdAt)}</td>
                      <td className="text-end">{formatVND(o.total)}</td>
                      <td><StatusBadge status={o.status} /></td>
                    </tr>
                  ))}
                  {orders.length === 0 && <tr><td colSpan="4" className="text-secondary text-center">Chưa có đơn hàng</td></tr>}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
