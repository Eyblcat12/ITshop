// Lịch sử mua hàng: tìm theo mã đơn, lọc trạng thái / ngày, sắp xếp, phân trang
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/client';
import Pagination from '../components/Pagination';
import Loading from '../components/Loading';
import { StatusBadge, PaymentBadge } from '../components/OrderView';
import useQueryParams from '../hooks/useQueryParams';
import { formatDate, formatVND, ORDER_STATUS } from '../utils/format';

export default function MyOrders() {
  const [params, setParams, reset] = useQueryParams({ page: '1', limit: '5', sort: 'createdAt', order: 'desc' });
  const [data, setData] = useState(null);

  useEffect(() => {
    setData(null);
    api.get('/orders/my', { params }).then((r) => setData(r.data));
  }, [params]);

  return (
    <div className="container py-4">
      <h3 className="fw-bold mb-3">Đơn hàng của tôi</h3>

      <div className="card border-0 shadow-sm mb-3">
        <div className="card-body row g-2 align-items-end">
          <div className="col-md-3">
            <label className="form-label small">Mã đơn</label>
            <input className="form-control form-control-sm" defaultValue={params.q || ''} key={params.q || ''} placeholder="Tìm mã đơn..." onKeyDown={(e) => e.key === 'Enter' && setParams({ q: e.target.value.trim() })} />
          </div>
          <div className="col-md-2">
            <label className="form-label small">Trạng thái</label>
            <select className="form-select form-select-sm" value={params.status || ''} onChange={(e) => setParams({ status: e.target.value })}>
              <option value="">Tất cả</option>
              {Object.entries(ORDER_STATUS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
            </select>
          </div>
          <div className="col-md-2">
            <label className="form-label small">Từ ngày</label>
            <input type="date" className="form-control form-control-sm" value={params.from || ''} onChange={(e) => setParams({ from: e.target.value })} />
          </div>
          <div className="col-md-2">
            <label className="form-label small">Đến ngày</label>
            <input type="date" className="form-control form-control-sm" value={params.to || ''} onChange={(e) => setParams({ to: e.target.value })} />
          </div>
          <div className="col-md-2">
            <label className="form-label small">Sắp xếp</label>
            <select className="form-select form-select-sm" value={`${params.sort}:${params.order}`} onChange={(e) => { const [sort, order] = e.target.value.split(':'); setParams({ sort, order }); }}>
              <option value="createdAt:desc">Mới nhất</option>
              <option value="createdAt:asc">Cũ nhất</option>
              <option value="total:desc">Tổng tiền cao</option>
              <option value="total:asc">Tổng tiền thấp</option>
            </select>
          </div>
          <div className="col-md-1"><button type="button" className="btn btn-sm btn-outline-secondary w-100" onClick={reset}>Xoá lọc</button></div>
        </div>
      </div>

      {!data ? <Loading /> : data.items.length === 0 ? (
        <div className="text-center text-secondary py-5">
          <i className="bi bi-bag-x fs-1 d-block" />
          Chưa có đơn hàng nào. <Link to="/products">Mua sắm ngay</Link>
        </div>
      ) : (
        <>
          {data.items.map((order) => (
            <div className="card border-0 shadow-sm mb-3" key={order.id}>
              <div className="card-header bg-white d-flex flex-wrap justify-content-between align-items-center gap-2">
                <div>
                  <b>#{order.code}</b>
                  <span className="text-secondary small ms-2">{formatDate(order.createdAt)}</span>
                </div>
                <div className="d-flex gap-2"><PaymentBadge status={order.paymentStatus} /><StatusBadge status={order.status} /></div>
              </div>
              <div className="card-body py-2">
                {order.items.slice(0, 2).map((i) => (
                  <div key={i.id} className="small d-flex justify-content-between">
                    <span>{i.productName} <span className="text-secondary">x{i.quantity}</span></span>
                    <span>{formatVND(i.price * i.quantity)}</span>
                  </div>
                ))}
                {order.items.length > 2 && <div className="small text-secondary">... và {order.items.length - 2} sản phẩm khác</div>}
              </div>
              <div className="card-footer bg-white d-flex justify-content-between align-items-center">
                <span>Tổng: <b className="text-danger">{formatVND(order.total)}</b></span>
                <Link to={`/my-orders/${order.code}`} className="btn btn-sm btn-outline-primary">Xem chi tiết</Link>
              </div>
            </div>
          ))}
          <Pagination pagination={data.pagination} onChange={(page) => setParams({ page }, { resetPage: false })} />
        </>
      )}
    </div>
  );
}
