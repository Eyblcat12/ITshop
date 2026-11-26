// Quản lý vai trò (role) và phân quyền bằng checkbox
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api, { errorMessage } from '../../api/client';
import Loading from '../../components/Loading';
import Modal from '../../components/admin/Modal';
import SortTh from '../../components/admin/SortTh';
import SearchBox from '../../components/admin/SearchBox';
import ListFooter from '../../components/admin/ListFooter';
import useQueryParams from '../../hooks/useQueryParams';

const SYSTEM_ROLES = ['admin', 'customer'];

export default function AdminRoles() {
  const [params, setParams] = useQueryParams({ page: '1', limit: '10', sort: 'createdAt', order: 'asc' });
  const [data, setData] = useState(null);
  const [permissions, setPermissions] = useState([]);
  const [editing, setEditing] = useState(null);

  const load = () => api.get('/admin/roles', { params }).then((r) => setData(r.data));
  useEffect(() => { api.get('/admin/permissions').then((r) => setPermissions(r.data)); }, []);
  useEffect(() => { load(); }, [params]); // eslint-disable-line react-hooks/exhaustive-deps

  const labelOf = (key) => permissions.find((p) => p.key === key)?.label || key;

  const togglePerm = (key) => {
    const has = editing.permissions.includes(key);
    setEditing({ ...editing, permissions: has ? editing.permissions.filter((p) => p !== key) : [...editing.permissions, key] });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      if (editing.id) await api.put(`/admin/roles/${editing.id}`, editing);
      else await api.post('/admin/roles', editing);
      toast.success('Đã lưu vai trò');
      setEditing(null);
      load();
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  const handleDelete = async (r) => {
    if (!window.confirm(`Xoá vai trò "${r.name}"?`)) return;
    try {
      await api.delete(`/admin/roles/${r.id}`);
      toast.success('Đã xoá vai trò');
      load();
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  const isSystem = editing && SYSTEM_ROLES.includes(editing.name) && editing.id;

  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h4 className="fw-bold mb-0">Vai trò & phân quyền</h4>
        <button type="button" className="btn btn-primary" onClick={() => setEditing({ name: '', description: '', permissions: [] })}><i className="bi bi-plus-lg me-1" />Thêm vai trò</button>
      </div>
      <div className="card border-0 shadow-sm">
        <div className="card-body">
          <div className="row mb-3"><div className="col-md-4"><SearchBox value={params.q} onSearch={(q) => setParams({ q })} placeholder="Tên vai trò..." /></div></div>
          {!data ? <Loading /> : (
            <div className="table-responsive">
              <table className="table table-hover align-middle">
                <thead className="table-light">
                  <tr>
                    <SortTh field="name" label="Tên vai trò" params={params} setParams={setParams} />
                    <th>Mô tả</th>
                    <th>Quyền</th>
                    <SortTh field="userCount" label="Số tài khoản" params={params} setParams={setParams} className="text-center" />
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {data.items.map((r) => (
                    <tr key={r.id}>
                      <td><span className="badge bg-dark">{r.name}</span> {SYSTEM_ROLES.includes(r.name) && <small className="text-secondary">(hệ thống)</small>}</td>
                      <td className="small">{r.description}</td>
                      <td style={{ maxWidth: 380 }}>
                        {r.name === 'admin' && <span className="badge bg-danger">Toàn quyền</span>}
                        {r.name === 'customer' && <span className="text-secondary small">Không vào được trang quản trị</span>}
                        {!SYSTEM_ROLES.includes(r.name) && r.permissions.map((p) => <span key={p} className="badge bg-primary-subtle text-primary me-1 mb-1">{labelOf(p)}</span>)}
                      </td>
                      <td className="text-center">{r.userCount}</td>
                      <td className="text-nowrap">
                        <button type="button" className="btn btn-sm btn-outline-primary me-1" onClick={() => setEditing(r)}><i className="bi bi-pencil" /></button>
                        {!SYSTEM_ROLES.includes(r.name) && <button type="button" className="btn btn-sm btn-outline-danger" onClick={() => handleDelete(r)}><i className="bi bi-trash" /></button>}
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

      <Modal show={Boolean(editing)} title={editing?.id ? 'Sửa vai trò' : 'Thêm vai trò'} onClose={() => setEditing(null)} footer={<button type="submit" form="roleForm" className="btn btn-primary">Lưu</button>}>
        {editing && (
          <form id="roleForm" onSubmit={handleSave}>
            {isSystem && <div className="alert alert-info small">Vai trò hệ thống: chỉ được sửa mô tả.</div>}
            <div className="mb-2">
              <label className="form-label">Tên vai trò * (chữ thường, không dấu)</label>
              <input className="form-control" value={editing.name} disabled={isSystem} onChange={(e) => setEditing({ ...editing, name: e.target.value })} required placeholder="vd: marketing" />
            </div>
            <div className="mb-3">
              <label className="form-label">Mô tả</label>
              <input className="form-control" value={editing.description || ''} onChange={(e) => setEditing({ ...editing, description: e.target.value })} />
            </div>
            {!isSystem && (
              <>
                <label className="form-label">Quyền truy cập</label>
                {permissions.map((p) => (
                  <div className="form-check" key={p.key}>
                    <input className="form-check-input" type="checkbox" id={`perm-${p.key}`} checked={editing.permissions.includes(p.key)} onChange={() => togglePerm(p.key)} />
                    <label className="form-check-label" htmlFor={`perm-${p.key}`}>{p.label}</label>
                  </div>
                ))}
              </>
            )}
          </form>
        )}
      </Modal>
    </>
  );
}
