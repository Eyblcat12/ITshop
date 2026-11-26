// Quản lý tài khoản quản trị: thêm, sửa (vai trò, khoá/mở), đổi mật khẩu, xoá
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api, { errorMessage } from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import Loading from '../../components/Loading';
import Modal from '../../components/admin/Modal';
import SortTh from '../../components/admin/SortTh';
import SearchBox from '../../components/admin/SearchBox';
import ListFooter from '../../components/admin/ListFooter';
import useQueryParams from '../../hooks/useQueryParams';
import { formatDate } from '../../utils/format';

export default function AdminAccounts() {
  const { user: me } = useAuth();
  const [params, setParams, reset] = useQueryParams({ page: '1', limit: '10', sort: 'createdAt', order: 'desc' });
  const [data, setData] = useState(null);
  const [roles, setRoles] = useState([]);
  const [editing, setEditing] = useState(null); // modal thêm / sửa
  const [pwdUser, setPwdUser] = useState(null); // modal đổi mật khẩu
  const [newPwd, setNewPwd] = useState('');

  const load = () => api.get('/admin/accounts', { params }).then((r) => setData(r.data));
  useEffect(() => {
    api.get('/admin/roles', { params: { type: 'staff', limit: 100 } }).then((r) => setRoles(r.data.items));
  }, []);
  useEffect(() => { load(); }, [params]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      if (editing.id) {
        await api.put(`/admin/accounts/${editing.id}`, {
          fullName: editing.fullName, phone: editing.phone, roleId: editing.roleId, isActive: editing.isActive,
        });
      } else {
        await api.post('/admin/accounts', editing);
      }
      toast.success('Đã lưu tài khoản');
      setEditing(null);
      load();
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  const handleDelete = async (u) => {
    if (!window.confirm(`Xoá tài khoản ${u.email}?`)) return;
    try {
      await api.delete(`/admin/accounts/${u.id}`);
      toast.success('Đã xoá tài khoản');
      load();
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  const handleChangePwd = async (e) => {
    e.preventDefault();
    try {
      const { data: res } = await api.put(`/admin/accounts/${pwdUser.id}/password`, { password: newPwd });
      toast.success(res.message);
      setPwdUser(null);
      setNewPwd('');
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h4 className="fw-bold mb-0">Tài khoản quản trị</h4>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => setEditing({ fullName: '', email: '', phone: '', password: '', roleId: roles[0]?.id || '', isActive: true })}
        >
          <i className="bi bi-plus-lg me-1" />Thêm tài khoản
        </button>
      </div>
      <div className="card border-0 shadow-sm">
        <div className="card-body">
          <div className="row g-2 mb-3">
            <div className="col-md-4"><SearchBox value={params.q} onSearch={(q) => setParams({ q })} placeholder="Tên, email, SĐT..." /></div>
            <div className="col-md-3">
              <select className="form-select form-select-sm" value={params.roleId || ''} onChange={(e) => setParams({ roleId: e.target.value })}>
                <option value="">Mọi vai trò</option>
                {roles.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
              </select>
            </div>
            <div className="col-md-3">
              <select className="form-select form-select-sm" value={params.isActive || ''} onChange={(e) => setParams({ isActive: e.target.value })}>
                <option value="">Mọi trạng thái</option>
                <option value="true">Hoạt động</option>
                <option value="false">Đã khoá</option>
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
                    <th>Vai trò</th>
                    <th>Trạng thái</th>
                    <SortTh field="createdAt" label="Ngày tạo" params={params} setParams={setParams} />
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {data.items.map((u) => (
                    <tr key={u.id}>
                      <td className="fw-semibold">{u.fullName} {u.id === me.id && <span className="badge bg-info-subtle text-info">Bạn</span>}</td>
                      <td className="small">{u.email}</td>
                      <td className="small">{u.phone}</td>
                      <td><span className="badge bg-dark">{u.Role?.name}</span></td>
                      <td>{u.isActive ? <span className="badge bg-success">Hoạt động</span> : <span className="badge bg-danger">Đã khoá</span>}</td>
                      <td className="small">{formatDate(u.createdAt, false)}</td>
                      <td className="text-nowrap">
                        <button type="button" className="btn btn-sm btn-outline-primary me-1" title="Sửa" onClick={() => setEditing({ ...u, roleId: u.Role?.id })}><i className="bi bi-pencil" /></button>
                        <button type="button" className="btn btn-sm btn-outline-warning me-1" title="Đổi mật khẩu" onClick={() => setPwdUser(u)}><i className="bi bi-key" /></button>
                        {u.id !== me.id && <button type="button" className="btn btn-sm btn-outline-danger" title="Xoá" onClick={() => handleDelete(u)}><i className="bi bi-trash" /></button>}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <ListFooter pagination={data?.pagination} params={params} setParams={setParams} />
        </div>
      </div>

      <Modal show={Boolean(editing)} title={editing?.id ? 'Sửa tài khoản' : 'Thêm tài khoản quản trị'} onClose={() => setEditing(null)} footer={<button type="submit" form="accountForm" className="btn btn-primary">Lưu</button>}>
        {editing && (
          <form id="accountForm" onSubmit={handleSave}>
            <div className="mb-2"><label className="form-label">Email *</label><input type="email" className="form-control" value={editing.email} disabled={Boolean(editing.id)} onChange={(e) => setEditing({ ...editing, email: e.target.value })} required /></div>
            <div className="mb-2"><label className="form-label">Họ tên *</label><input className="form-control" value={editing.fullName} onChange={(e) => setEditing({ ...editing, fullName: e.target.value })} required /></div>
            <div className="mb-2"><label className="form-label">SĐT</label><input className="form-control" value={editing.phone || ''} onChange={(e) => setEditing({ ...editing, phone: e.target.value })} /></div>
            {!editing.id && <div className="mb-2"><label className="form-label">Mật khẩu *</label><input type="password" minLength={6} className="form-control" value={editing.password} onChange={(e) => setEditing({ ...editing, password: e.target.value })} required /></div>}
            <div className="mb-2">
              <label className="form-label">Vai trò *</label>
              <select className="form-select" value={editing.roleId} onChange={(e) => setEditing({ ...editing, roleId: e.target.value })} required disabled={editing.id === me.id}>
                {roles.map((r) => <option key={r.id} value={r.id}>{r.name} - {r.description}</option>)}
              </select>
            </div>
            {editing.id && editing.id !== me.id && (
              <div className="form-check form-switch">
                <input className="form-check-input" type="checkbox" id="aActive" checked={editing.isActive} onChange={(e) => setEditing({ ...editing, isActive: e.target.checked })} />
                <label className="form-check-label" htmlFor="aActive">Đang hoạt động</label>
              </div>
            )}
          </form>
        )}
      </Modal>

      <Modal show={Boolean(pwdUser)} title={`Đổi mật khẩu: ${pwdUser?.email}`} onClose={() => setPwdUser(null)} footer={<button type="submit" form="pwdForm" className="btn btn-warning">Đổi mật khẩu</button>}>
        <form id="pwdForm" onSubmit={handleChangePwd}>
          <label className="form-label">Mật khẩu mới (≥ 6 ký tự)</label>
          <input type="password" minLength={6} className="form-control" value={newPwd} onChange={(e) => setNewPwd(e.target.value)} required />
        </form>
      </Modal>
    </>
  );
}
