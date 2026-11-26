// Quản lý đơn hàng: tìm theo mã/tên/SĐT, lọc trạng thái, thanh toán, loại khách, khoảng ngày; sắp xếp; phân trang
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/client';
import Loading from '../../components/Loading';
import SortTh from '../../components/admin/SortTh';
import SearchBox from '../../components/admin/SearchBox';
import ListFooter from '../../components/admin/ListFooter';
import { StatusBadge, PaymentBadge } from '../../components/OrderView';
import useQueryParams from '../../hooks/useQueryParams';
import { formatDate, formatVND, ORDER_STATUS } from '../../utils/format';

export default function AdminOrders() {
  const [params, setParams, reset] = useQueryParams({ page: '1', limit: '10', sort: 'createdAt', order: 'desc' });
  const [data, setData] = useState(null);

  useEffect(() => {
    setData(null);
    api.get('/admin/orders', { params }).then((r) => setData(r.data));
  }, [params]);

  return (
    <>
      <h4 className="fw-bold mb-3">Đơn hàng</h4>
      {/* Tab lọc nhanh theo trạng thái */}
      <ul className="nav nav-pills mb-3 flex-nowrap overflow-auto">
        {[['', 'Tất cả'], ...Object.entries(ORDER_STATUS).map(([k, v]) => [k, v.label])].map(([k, label]) => (
          <li className="nav-item" key={k}>
            <button type="button" className={`nav-link text-nowrap ${(params.status || '') === k ? 'active' : ''}`} onClick={() => setParams({ status: k })}>{label}</button>
          </li>
        ))}
      </ul>
      <div className="card border-0 shadow-sm">
        <div className="card-body">
          <div className="row g-2 mb-3">
            <div className="col-md-3"><SearchBox value={params.q} onSearch={(q) => setParams({ q })} placeholder="Mã đơn, tên, SĐT..." /></div>
            <div className="col-md-2">
              <select className="form-select form-select-sm" value={params.paymentMethod || ''} onChange={(e) => setParams({ paymentMethod: e.target.value })}>
                <option value="">Mọi hình thức TT</option>
                <option value="COD">COD</option>
                <option value="VNPAY">VNPay</option>
              </select>
            </div>
            <div className="col-md-2">
              <select className="form-select form-select-sm" value={params.paymentStatus || ''} onChange={(e) => setParams({ paymentStatus: e.target.value })}>
                <option value="">Mọi trạng thái TT</option>
                <option value="paid">Đã thanh toán</option>
                <option value="unpaid">Chưa thanh toán</option>
                <option value="failed">Thanh toán lỗi</option>
              </select>
            </div>
            <div className="col-md-1">
              <select className="form-select form-select-sm" value={params.customerType || ''} onChange={(e) => setParams({ customerType: e.target.value })}>
                <option value="">Mọi khách</option>
                <option value="member">Thành viên</option>
                <option value="guest">Vãng lai</option>
              </select>
            </div>
            <div className="col-md-3 d-flex gap-1">
              <input type="date" className="form-control form-control-sm" value={params.from || ''} onChange={(e) => setParams({ from: e.target.value })} />
              <input type="date" className="form-control form-control-sm" value={params.to || ''} onChange={(e) => setParams({ to: e.target.value })} />
            </div>
            <div className="col-md-1"><button type="button" className="btn btn-sm btn-outline-secondary w-100" onClick={reset}>Xoá lọc</button></div>
          </div>

          {!data ? <Loading /> : (
            <div className="table-responsive">
              <table className="table table-hover align-middle">
                <thead className="table-light">
                  <tr>
                    <SortTh field="code" label="Mã đơn" params={params} setParams={setParams} />
                    <th>Khách hàng</th>
                    <th>SĐT</th>
                    <SortTh field="total" label="Tổng tiền" params={params} setParams={setParams} className="text-end" />
                    <th>Thanh toán</th>
                    <SortTh field="status" label="Trạng thái" params={params} setParams={setParams} />
                    <SortTh field="createdAt" label="Ngày đặt" params={params} setParams={setParams} />
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {data.items.map((o) => (
                    <tr key={o.id}>
                      <td><Link to={`/admin/orders/${o.id}`} className="fw-semibold">{o.code}</Link></td>
                      <td>
                        {o.customerName}
                        {o.User ? <span className="badge bg-primary-subtle text-primary ms-1">Thành viên</span> : <span className="badge bg-light text-secondary border ms-1">Vãng lai</span>}
                      </td>
                      <td>{o.phone}</td>
                      <td className="text-end fw-semibold text-nowrap">{formatVND(o.total)}</td>
                      <td className="small"><div>{o.paymentMethod}</div><PaymentBadge status={o.paymentStatus} /></td>
                      <td><StatusBadge status={o.status} /></td>
                      <td className="small text-nowrap">{formatDate(o.createdAt)}</td>
                      <td><Link to={`/admin/orders/${o.id}`} className="btn btn-sm btn-outline-primary"><i className="bi bi-eye" /></Link></td>
                    </tr>
                  ))}
                  {data.items.length === 0 && <tr><td colSpan="8" className="text-center text-secondary py-4">Không có đơn hàng</td></tr>}
                </tbody>
              </table>
            </div>
          )}
          <ListFooter pagination={data?.pagination} params={params} setParams={setParams} />
        </div>
      </div>
    </>
  );
}
