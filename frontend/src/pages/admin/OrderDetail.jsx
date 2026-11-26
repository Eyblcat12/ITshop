// Chi tiết đơn hàng (admin): thông tin người nhận, sản phẩm, tài khoản khách (nếu có), cập nhật trạng thái
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import api, { errorMessage } from '../../api/client';
import Loading from '../../components/Loading';
import OrderView from '../../components/OrderView';
import { formatDate, formatVND, ORDER_STATUS } from '../../utils/format';

export default function AdminOrderDetail() {
  const { id } = useParams();
  const [data, setData] = useState(null);

  const load = () => api.get(`/admin/orders/${id}`).then((r) => setData(r.data));
  useEffect(() => { load(); }, [id]); // eslint-disable-line react-hooks/exhaustive-deps

  const updateStatus = async (status) => {
    if (!window.confirm(`Chuyển đơn sang "${ORDER_STATUS[status].label}"?`)) return;
    try {
      const { data: res } = await api.put(`/admin/orders/${id}/status`, { status });
      toast.success(res.message);
      load();
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  if (!data) return <Loading />;
  const { order, nextStatus } = data;
  const customer = order.User;

  return (
    <>
      <Link to="/admin/orders" className="small"><i className="bi bi-arrow-left" /> Danh sách đơn hàng</Link>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <h4 className="fw-bold mb-0">Đơn hàng #{order.code}</h4>
        <div className="d-flex gap-2 flex-wrap">
          {nextStatus.map((s) => (
            <button key={s} type="button" className={`btn btn-sm ${s === 'cancelled' ? 'btn-outline-danger' : 'btn-primary'}`} onClick={() => updateStatus(s)}>
              {s === 'cancelled' ? <i className="bi bi-x-circle me-1" /> : <i className="bi bi-arrow-right-circle me-1" />}
              {ORDER_STATUS[s].label}
            </button>
          ))}
        </div>
      </div>

      <OrderView order={order} />

      <div className="row g-3 mt-1">
        <div className="col-md-6">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body">
              <h6 className="fw-bold"><i className="bi bi-person-badge me-2" />Tài khoản khách hàng</h6>
              {customer ? (
                <>
                  <div><Link to={`/admin/customers/${customer.id}`} className="fw-semibold">{customer.fullName}</Link></div>
                  <div className="small">{customer.email}</div>
                  <div className="small">{customer.phone}</div>
                  <div className="small text-secondary">Thành viên từ {formatDate(customer.createdAt, false)}</div>
                  {customer.premiumUntil && new Date(customer.premiumUntil) > new Date() && <span className="badge bg-warning text-dark mt-1"><i className="bi bi-gem me-1" />Premium</span>}
                </>
              ) : <div className="text-secondary small">Khách vãng lai (đặt hàng không cần tài khoản)</div>}
            </div>
          </div>
        </div>
        <div className="col-md-6">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body">
              <h6 className="fw-bold"><i className="bi bi-credit-card me-2" />Giao dịch thanh toán</h6>
              {order.Payments?.length ? (
                <table className="table table-sm small mb-0">
                  <thead><tr><th>Mã GD</th><th>Số tiền</th><th>Trạng thái</th><th>Thời gian</th></tr></thead>
                  <tbody>
                    {order.Payments.map((p) => (
                      <tr key={p.txnRef}><td>{p.txnRef}</td><td>{formatVND(p.amount)}</td><td>{p.status}</td><td>{formatDate(p.createdAt)}</td></tr>
                    ))}
                  </tbody>
                </table>
              ) : <div className="text-secondary small">Không có giao dịch online</div>}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
