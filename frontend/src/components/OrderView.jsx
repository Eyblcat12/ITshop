// Hiển thị chi tiết 1 đơn hàng (dùng cho khách và admin): tiến trình, người nhận, sản phẩm, tổng tiền
import { imageUrl } from '../api/client';
import {
  formatDate, formatVND, ORDER_STATUS, PAYMENT_METHOD, PAYMENT_STATUS,
} from '../utils/format';

const STEPS = ['pending', 'preparing', 'shipping', 'delivered', 'completed'];

export function StatusBadge({ status }) {
  const s = ORDER_STATUS[status] || { label: status, color: 'secondary' };
  return <span className={`badge bg-${s.color}`}>{s.label}</span>;
}

export function PaymentBadge({ status }) {
  const s = PAYMENT_STATUS[status] || { label: status, color: 'secondary' };
  return <span className={`badge bg-${s.color}-subtle text-${s.color}-emphasis border border-${s.color}-subtle`}>{s.label}</span>;
}

// Thanh tiến trình trạng thái đơn
function StatusProgress({ status }) {
  if (status === 'cancelled') {
    return <div className="alert alert-danger py-2 mb-0"><i className="bi bi-x-circle me-2" />Đơn hàng đã bị huỷ</div>;
  }
  const current = STEPS.indexOf(status);
  return (
    <div className="d-flex justify-content-between position-relative">
      {STEPS.map((step, i) => (
        <div key={step} className="text-center flex-fill">
          <div className={`rounded-circle mx-auto d-flex align-items-center justify-content-center ${i <= current ? 'bg-success text-white' : 'bg-light text-secondary border'}`} style={{ width: 36, height: 36 }}>
            {i < current ? <i className="bi bi-check-lg" /> : i + 1}
          </div>
          <div className={`small mt-1 ${i <= current ? 'fw-semibold' : 'text-secondary'}`}>{ORDER_STATUS[step].label}</div>
        </div>
      ))}
    </div>
  );
}

export default function OrderView({ order }) {
  return (
    <>
      <div className="card border-0 shadow-sm mb-3">
        <div className="card-body">
          <StatusProgress status={order.status} />
        </div>
      </div>
      <div className="row g-3">
        <div className="col-md-6">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body">
              <h6 className="fw-bold"><i className="bi bi-person me-2" />Thông tin người nhận</h6>
              <div>{order.customerName}</div>
              <div><i className="bi bi-telephone me-1" />{order.phone}</div>
              {order.email && <div><i className="bi bi-envelope me-1" />{order.email}</div>}
              <div><i className="bi bi-geo-alt me-1" />{order.address}</div>
              {order.note && <div className="text-secondary small mt-1">Ghi chú: {order.note}</div>}
            </div>
          </div>
        </div>
        <div className="col-md-6">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body">
              <h6 className="fw-bold"><i className="bi bi-receipt me-2" />Thông tin đơn hàng</h6>
              <div>Mã đơn: <b>{order.code}</b></div>
              <div>Ngày đặt: {formatDate(order.createdAt)}</div>
              <div>Trạng thái: <StatusBadge status={order.status} /></div>
              <div>Thanh toán: {PAYMENT_METHOD[order.paymentMethod]} <PaymentBadge status={order.paymentStatus} /></div>
            </div>
          </div>
        </div>
      </div>

      <div className="card border-0 shadow-sm mt-3">
        <div className="table-responsive">
          <table className="table align-middle mb-0">
            <thead className="table-light">
              <tr><th>Sản phẩm</th><th className="text-end">Đơn giá</th><th className="text-center">SL</th><th className="text-end">Thành tiền</th></tr>
            </thead>
            <tbody>
              {order.items.map((i) => (
                <tr key={i.id}>
                  <td><img src={imageUrl(i.productImage)} alt="" className="table-thumb me-2" />{i.productName}</td>
                  <td className="text-end">{formatVND(i.price)}</td>
                  <td className="text-center">{i.quantity}</td>
                  <td className="text-end fw-semibold">{formatVND(i.price * i.quantity)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr><td colSpan="3" className="text-end">Tạm tính</td><td className="text-end">{formatVND(order.subtotal)}</td></tr>
              {order.discount > 0 && <tr><td colSpan="3" className="text-end text-success">Giảm giá Premium</td><td className="text-end text-success">-{formatVND(order.discount)}</td></tr>}
              <tr><td colSpan="3" className="text-end fw-bold">Tổng cộng</td><td className="text-end fw-bold text-danger fs-5">{formatVND(order.total)}</td></tr>
            </tfoot>
          </table>
        </div>
      </div>
    </>
  );
}
