// Kết quả thanh toán (VNPay redirect về backend, backend chuyển tiếp về đây)
import { useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function PaymentResult() {
  const [searchParams] = useSearchParams();
  const { user, refreshUser } = useAuth();
  const status = searchParams.get('status');
  const type = searchParams.get('type');
  const code = searchParams.get('code');
  const success = status === 'success';

  // Cập nhật lại thông tin user (trạng thái Premium mới)
  useEffect(() => { refreshUser(); }, [refreshUser]);

  let message;
  if (status === 'invalid') message = 'Chữ ký giao dịch không hợp lệ.';
  else if (type === 'premium') message = success ? 'Tài khoản của bạn đã được nâng cấp Premium!' : 'Nâng cấp Premium không thành công.';
  else message = success ? `Đơn hàng ${code} đã được thanh toán.` : `Thanh toán đơn hàng ${code} không thành công. Bạn có thể thanh toán lại trong chi tiết đơn hàng.`;

  let orderLink = `/track-order?code=${code}`;
  if (user) orderLink = `/my-orders/${code}`;

  return (
    <div className="container py-5">
      <div className="card border-0 shadow-sm mx-auto text-center" style={{ maxWidth: 520 }}>
        <div className="card-body p-5">
          <i className={`bi ${success ? 'bi-check-circle-fill text-success' : 'bi-x-circle-fill text-danger'} display-1`} />
          <h3 className="fw-bold mt-3">{success ? 'Thanh toán thành công' : 'Thanh toán thất bại'}</h3>
          <p className="text-secondary">{message}</p>
          <div className="d-flex gap-2 justify-content-center">
            {type === 'order' && code && <Link to={orderLink} className="btn btn-primary">Xem đơn hàng</Link>}
            {type === 'premium' && <Link to="/profile" className="btn btn-primary">Tài khoản của tôi</Link>}
            <Link to="/" className="btn btn-outline-primary">Về trang chủ</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
