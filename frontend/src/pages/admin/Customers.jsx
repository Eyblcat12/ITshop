// Quản lý khách hàng: danh sách, tìm kiếm, lọc, sắp xếp; cập nhật thông tin; khoá / mở khoá (active)
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import api, { errorMessage } from '../../api/client';
import Loading from '../../components/Loading';
import Modal from '../../components/admin/Modal';
import SortTh from '../../components/admin/SortTh';
import SearchBox from '../../components/admin/SearchBox';
import ListFooter from '../../components/admin/ListFooter';
import useQueryParams from '../../hooks/useQueryParams';
import { formatDate, formatVND } from '../../utils/format';

const isPremium = (u) => u.premiumUntil && new Date(u.premiumUntil) > new Date();

export default function AdminCustomers() {
  const [params, setParams, reset] = useQueryParams({ page: '1', limit: '10', sort: 'createdAt', order: 'desc' });
  const [data, setData] = useState(null);
  const [editing, setEditing] = useState(null);

  const load = () => api.get('/admin/customers', { params }).then((r) => setData(r.data));
  useEffect(() => { load(); }, [params]); // eslint-disable-line react-hooks/exhaustive-deps

  const toggleActive = async (u) => {
    const action = u.isActive ? 'khoá' : 'mở khoá';
    if (!window.confirm(`Bạn muốn ${action} tài khoản ${u.email}?`)) return;
    try {
      await api.put(`/admin/customers/${u.id}`, { isActive: !u.isActive });
      toast.success(`Đã ${action} tài khoản`);
      load();
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      await api.put(`/admin/customers/${editing.id}`, {
        fullName: editing.fullName, phone: editing.phone, address: editing.address, isActive: editing.isActive,
      });
      toast.success('Đã cập nhật khách hàng');
      setEditing(null);
      load();
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  return (
    <>
      <h4 className="fw-bold mb-3">Khách hàng</h4>
      <div className="card border-0 shadow-sm">
        <div className="card-body">
          <div className="row g-2 mb-3">
            <div className="col-md-4"><SearchBox value={params.q} onSearch={(q) => setParams({ q })} placeholder="Tên, email, SĐT..." /></div>
            <div className="col-md-2">
              <select className="form-select form-select-sm" value={params.isActive || ''} onChange={(e) => setParams({ isActive: e.target.value })}>
                <option value="">Mọi trạng thái</option>
                <option value="true">Đang hoạt động</option>
                <option value="false">Đã khoá</option>
              </select>
            </div>
            <div className="col-md-2">
              <select className="form-select form-select-sm" value={params.premium || ''} onChange={(e) => setParams({ premium: e.target.value })}>
                <option value="">Mọi gói</option>
                <option value="yes">Premium</option>
                <option value="no">Thường</option>
              </select>
            </div>
            <div className="col-md-2">
              <select className="form-select form-select-sm" value={params.loginType || ''} onChange={(e) => setParams({ loginType: e.target.value })}>
                <option value="">Mọi kiểu đăng nhập</option>
                <option value="google">Google</option>
              </select>
            </div>
            <div className="col-md-2"><button type="button" className="btn btn-sm btn-outline-secondary w-100" onClick={reset}>Xoá lọc</button></div>
          </div>

          {!data ? <Loading /> : (
            <div className="table-responsive">
              <table className="table table-hover align-middle">
                <thead className="table-light">
                  <tr>
                    <SortTh field="fullName" label="Họ tên" params={params} setParams={setParams} />
                    <SortTh field="email" label="Email" params={params} setParams={setParams} />
                    <th>SĐT</th>
                    <SortTh field="orderCount" label="Số đơn" params={params} setParams={setParams} className="text-center" />
                    <SortTh field="totalSpent" label="Tổng chi tiêu" params={params} setParams={setParams} className="text-end" />
                    <th>Trạng thái</th>
                    <SortTh field="createdAt" label="Ngày đăng ký" params={params} setParams={setParams} />
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {data.items.map((u) => (
                    <tr key={u.id}>
                      <td>
                        <Link to={`/admin/customers/${u.id}`} className="fw-semibold">{u.fullName}</Link>
                        {isPremium(u) && <i className="bi bi-gem text-warning ms-1" title="Premium" />}
                        {u.googleId && <i className="bi bi-google text-danger ms-1" title="Đăng nhập Google" />}
                      </td>
                      <td className="small">{u.email}</td>
                      <td className="small">{u.phone}</td>
                      <td className="text-center">{u.orderCount}</td>
                      <td className="text-end text-nowrap">{formatVND(u.totalSpent)}</td>
                      <td>{u.isActive ? <span className="badge bg-success">Hoạt động</span> : <span className="badge bg-danger">Đã khoá</span>}</td>
                      <td className="small text-nowrap">{formatDate(u.createdAt, false)}</td>
                      <td className="text-nowrap">
                        <button type="button" className="btn btn-sm btn-outline-primary me-1" title="Sửa" onClick={() => setEditing(u)}><i className="bi bi-pencil" /></button>
                        <button type="button" className={`btn btn-sm ${u.isActive ? 'btn-outline-danger' : 'btn-outline-success'}`} title={u.isActive ? 'Khoá' : 'Mở khoá'} onClick={() => toggleActive(u)}>
                          <i className={`bi ${u.isActive ? 'bi-lock' : 'bi-unlock'}`} />
                        </button>
                      </td>
                    </tr>
                  ))}
                  {data.items.length === 0 && <tr><td colSpan="8" className="text-center text-secondary py-4">Không có khách hàng</td></tr>}
                </tbody>
              </table>
            </div>
          )}
          <ListFooter pagination={data?.pagination} params={params} setParams={setParams} />
        </div>
      </div>

      <Modal show={Boolean(editing)} title="Cập nhật khách hàng" onClose={() => setEditing(null)} footer={<button type="submit" form="customerForm" className="btn btn-primary">Lưu</button>}>
        {editing && (
          <form id="customerForm" onSubmit={handleSave}>
            <div className="mb-2"><label className="form-label">Email</label><input className="form-control" value={editing.email} disabled /></div>
            <div className="mb-2"><label className="form-label">Họ tên</label><input className="form-control" value={editing.fullName} onChange={(e) => setEditing({ ...editing, fullName: e.target.value })} required /></div>
            <div className="mb-2"><label className="form-label">SĐT</label><input className="form-control" value={editing.phone || ''} onChange={(e) => setEditing({ ...editing, phone: e.target.value })} /></div>
            <div className="mb-2"><label className="form-label">Địa chỉ</label><input className="form-control" value={editing.address || ''} onChange={(e) => setEditing({ ...editing, address: e.target.value })} /></div>
            <div className="form-check form-switch">
              <input className="form-check-input" type="checkbox" id="cActive" checked={editing.isActive} onChange={(e) => setEditing({ ...editing, isActive: e.target.checked })} />
              <label className="form-check-label" htmlFor="cActive">Tài khoản đang hoạt động (active)</label>
            </div>
          </form>
        )}
      </Modal>
    </>
  );
}
