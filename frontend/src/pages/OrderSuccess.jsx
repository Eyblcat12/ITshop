// Trang thông báo đặt hàng thành công
import { Link, useLocation, useParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { formatVND } from '../utils/format';

export default function OrderSuccess() {
  const { code } = useParams();
  const { state } = useLocation();
  const { user } = useAuth();
  const order = state?.order;

  return (
    <div className="container py-5">
      <div className="card border-0 shadow-sm mx-auto text-center" style={{ maxWidth: 560 }}>
        <div className="card-body p-5">
          <i className="bi bi-check-circle-fill text-success display-1" />
          <h3 className="fw-bold mt-3">Đặt hàng thành công!</h3>
          <p className="text-secondary">Cảm ơn bạn đã mua sắm tại ITshop. Chúng tôi sẽ liên hệ xác nhận đơn trong thời gian sớm nhất.</p>
          <div className="bg-light rounded p-3 mb-3">
            <div>Mã đơn hàng: <b className="text-primary fs-5">{code}</b></div>
            {order && <div>Tổng tiền: <b className="text-danger">{formatVND(order.total)}</b></div>}
          </div>
          {!user && <p className="small text-secondary">Hãy lưu lại mã đơn hàng và số điện thoại để tra cứu trạng thái đơn.</p>}
          <div className="d-flex gap-2 justify-content-center flex-wrap">
            {user
              ? <Link to={`/my-orders/${code}`} className="btn btn-primary">Xem đơn hàng</Link>
              : <Link to={`/track-order?code=${code}`} className="btn btn-primary">Tra cứu đơn hàng</Link>}
            <Link to="/products" className="btn btn-outline-primary">Tiếp tục mua sắm</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
