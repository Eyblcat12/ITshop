// Quản lý danh mục: thêm / sửa (modal), xoá, tìm kiếm, sắp xếp, phân trang
import { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import api, { errorMessage } from '../../api/client';
import Loading from '../../components/Loading';
import Modal from '../../components/admin/Modal';
import SortTh from '../../components/admin/SortTh';
import SearchBox from '../../components/admin/SearchBox';
import ListFooter from '../../components/admin/ListFooter';
import useQueryParams from '../../hooks/useQueryParams';

const ICONS = ['laptop', 'phone', 'tablet', 'headphones', 'smartwatch', 'display', 'keyboard', 'mouse', 'camera', 'speaker', 'controller', 'printer', 'router', 'usb-drive', 'grid'];

export default function AdminCategories() {
  const [params, setParams] = useQueryParams({ page: '1', limit: '10', sort: 'createdAt', order: 'desc' });
  const [data, setData] = useState(null);
  const [editing, setEditing] = useState(null); // null = đóng modal, {} = thêm mới, {id,...} = sửa

  const load = () => api.get('/admin/categories', { params }).then((r) => setData(r.data));
  useEffect(() => { load(); }, [params]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      if (editing.id) await api.put(`/admin/categories/${editing.id}`, editing);
      else await api.post('/admin/categories', editing);
      toast.success('Đã lưu danh mục');
      setEditing(null);
      load();
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  const handleDelete = async (c) => {
    if (!window.confirm(`Xoá danh mục "${c.name}"?`)) return;
    try {
      await api.delete(`/admin/categories/${c.id}`);
      toast.success('Đã xoá danh mục');
      load();
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h4 className="fw-bold mb-0">Danh mục</h4>
        <button type="button" className="btn btn-primary" onClick={() => setEditing({ name: '', description: '', icon: 'grid' })}><i className="bi bi-plus-lg me-1" />Thêm danh mục</button>
      </div>
      <div className="card border-0 shadow-sm">
        <div className="card-body">
          <div className="row mb-3"><div className="col-md-4"><SearchBox value={params.q} onSearch={(q) => setParams({ q })} placeholder="Tên danh mục..." /></div></div>
          {!data ? <Loading /> : (
            <div className="table-responsive">
              <table className="table table-hover align-middle">
                <thead className="table-light">
                  <tr>
                    <th>Icon</th>
                    <SortTh field="name" label="Tên danh mục" params={params} setParams={setParams} />
                    <th>Slug</th>
                    <th>Mô tả</th>
                    <SortTh field="productCount" label="Số sản phẩm" params={params} setParams={setParams} className="text-center" />
                    <SortTh field="createdAt" label="Ngày tạo" params={params} setParams={setParams} />
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {data.items.map((c) => (
                    <tr key={c.id}>
                      <td><i className={`bi bi-${c.icon} fs-4 text-primary`} /></td>
                      <td className="fw-semibold">{c.name}</td>
                      <td className="text-secondary small">{c.slug}</td>
                      <td className="small">{c.description}</td>
                      <td className="text-center">{c.productCount}</td>
                      <td className="small">{new Date(c.createdAt).toLocaleDateString('vi-VN')}</td>
                      <td className="text-nowrap">
                        <button type="button" className="btn btn-sm btn-outline-primary me-1" onClick={() => setEditing(c)}><i className="bi bi-pencil" /></button>
                        <button type="button" className="btn btn-sm btn-outline-danger" onClick={() => handleDelete(c)}><i className="bi bi-trash" /></button>
                      </td>
                    </tr>
                  ))}
                  {data.items.length === 0 && <tr><td colSpan="7" className="text-center text-secondary py-4">Không có danh mục</td></tr>}
                </tbody>
              </table>
            </div>
          )}
          <ListFooter pagination={data?.pagination} params={params} setParams={setParams} />
        </div>
      </div>

      <Modal
        show={Boolean(editing)}
        title={editing?.id ? 'Sửa danh mục' : 'Thêm danh mục'}
        onClose={() => setEditing(null)}
        footer={<button type="submit" form="categoryForm" className="btn btn-primary">Lưu</button>}
      >
        {editing && (
          <form id="categoryForm" onSubmit={handleSave}>
            <div className="mb-3">
              <label className="form-label">Tên danh mục *</label>
              <input className="form-control" value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} required />
            </div>
            <div className="mb-3">
              <label className="form-label">Mô tả</label>
              <textarea className="form-control" rows="2" value={editing.description || ''} onChange={(e) => setEditing({ ...editing, description: e.target.value })} />
            </div>
            <label className="form-label">Icon</label>
            <div className="d-flex flex-wrap gap-2">
              {ICONS.map((icon) => (
                <button type="button" key={icon} className={`btn ${editing.icon === icon ? 'btn-primary' : 'btn-outline-secondary'}`} onClick={() => setEditing({ ...editing, icon })}>
                  <i className={`bi bi-${icon}`} />
                </button>
              ))}
            </div>
          </form>
        )}
      </Modal>
    </>
  );
}
