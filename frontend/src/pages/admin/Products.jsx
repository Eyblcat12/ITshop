// Quản lý sản phẩm: tìm kiếm, lọc (danh mục, trạng thái, tồn kho, giá), sắp xếp, phân trang, xoá
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import api, { errorMessage, imageUrl } from '../../api/client';
import Loading from '../../components/Loading';
import SortTh from '../../components/admin/SortTh';
import SearchBox from '../../components/admin/SearchBox';
import ListFooter from '../../components/admin/ListFooter';
import useQueryParams from '../../hooks/useQueryParams';
import { formatVND } from '../../utils/format';

export default function AdminProducts() {
  const [params, setParams, reset] = useQueryParams({ page: '1', limit: '10', sort: 'createdAt', order: 'desc' });
  const [data, setData] = useState(null);
  const [categories, setCategories] = useState([]);

  const load = () => api.get('/admin/products', { params }).then((r) => setData(r.data));
  useEffect(() => { api.get('/categories').then((r) => setCategories(r.data)); }, []);
  useEffect(() => { load(); }, [params]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleDelete = async (p) => {
    if (!window.confirm(`Xoá sản phẩm "${p.name}"?`)) return;
    try {
      const { data: res } = await api.delete(`/admin/products/${p.id}`);
      toast.success(res.message);
      load();
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  return (
    <>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h4 className="fw-bold mb-0">Sản phẩm</h4>
        <Link to="/admin/products/new" className="btn btn-primary"><i className="bi bi-plus-lg me-1" />Thêm sản phẩm</Link>
      </div>

      <div className="card border-0 shadow-sm">
        <div className="card-body">
          <div className="row g-2 mb-3">
            <div className="col-md-3"><SearchBox value={params.q} onSearch={(q) => setParams({ q })} placeholder="Tên / thương hiệu..." /></div>
            <div className="col-md-2">
              <select className="form-select form-select-sm" value={params.categoryId || ''} onChange={(e) => setParams({ categoryId: e.target.value })}>
                <option value="">Tất cả danh mục</option>
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
            <div className="col-md-2">
              <select className="form-select form-select-sm" value={params.isActive || ''} onChange={(e) => setParams({ isActive: e.target.value })}>
                <option value="">Mọi trạng thái</option>
                <option value="true">Đang bán</option>
                <option value="false">Đang ẩn</option>
              </select>
            </div>
            <div className="col-md-2">
              <select className="form-select form-select-sm" value={params.stock || ''} onChange={(e) => setParams({ stock: e.target.value })}>
                <option value="">Mọi tồn kho</option>
                <option value="in">Còn hàng</option>
                <option value="low">Sắp hết (1-5)</option>
                <option value="out">Hết hàng</option>
              </select>
            </div>
            <div className="col-md-2 d-flex gap-1">
              <input type="number" className="form-control form-control-sm" placeholder="Giá từ" defaultValue={params.minPrice} key={`min${params.minPrice}`} onBlur={(e) => e.target.value !== (params.minPrice || '') && setParams({ minPrice: e.target.value })} />
              <input type="number" className="form-control form-control-sm" placeholder="đến" defaultValue={params.maxPrice} key={`max${params.maxPrice}`} onBlur={(e) => e.target.value !== (params.maxPrice || '') && setParams({ maxPrice: e.target.value })} />
            </div>
            <div className="col-md-1"><button type="button" className="btn btn-sm btn-outline-secondary w-100" onClick={reset}>Xoá lọc</button></div>
          </div>

          {!data ? <Loading /> : (
            <div className="table-responsive">
              <table className="table table-hover align-middle">
                <thead className="table-light">
                  <tr>
                    <th>Ảnh</th>
                    <SortTh field="name" label="Tên sản phẩm" params={params} setParams={setParams} />
                    <th>Danh mục</th>
                    <SortTh field="price" label="Giá" params={params} setParams={setParams} className="text-end" />
                    <SortTh field="stock" label="Tồn kho" params={params} setParams={setParams} className="text-center" />
                    <SortTh field="sold" label="Đã bán" params={params} setParams={setParams} className="text-center" />
                    <th>Trạng thái</th>
                    <SortTh field="createdAt" label="Ngày tạo" params={params} setParams={setParams} />
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {data.items.map((p) => (
                    <tr key={p.id}>
                      <td><img src={imageUrl(p.image)} alt="" className="table-thumb" /></td>
                      <td>
                        <div className="fw-semibold">{p.name}</div>
                        <small className="text-secondary">{p.brand}</small>
                      </td>
                      <td>{p.Category?.name}</td>
                      <td className="text-end text-nowrap">
                        <div className="fw-semibold text-danger">{formatVND(p.salePrice || p.price)}</div>
                        {p.salePrice && <small className="text-secondary text-decoration-line-through">{formatVND(p.price)}</small>}
                      </td>
                      <td className="text-center">
                        <span className={`badge ${p.stock === 0 ? 'bg-danger' : p.stock <= 5 ? 'bg-warning text-dark' : 'bg-light text-dark border'}`}>{p.stock}</span>
                      </td>
                      <td className="text-center">{p.sold}</td>
                      <td>{p.isActive ? <span className="badge bg-success">Đang bán</span> : <span className="badge bg-secondary">Ẩn</span>}</td>
                      <td className="small text-nowrap">{new Date(p.createdAt).toLocaleDateString('vi-VN')}</td>
                      <td className="text-nowrap">
                        <Link to={`/admin/products/${p.id}`} className="btn btn-sm btn-outline-primary me-1" title="Sửa"><i className="bi bi-pencil" /></Link>
                        <button type="button" className="btn btn-sm btn-outline-danger" title="Xoá" onClick={() => handleDelete(p)}><i className="bi bi-trash" /></button>
                      </td>
                    </tr>
                  ))}
                  {data.items.length === 0 && <tr><td colSpan="9" className="text-center text-secondary py-4">Không có sản phẩm</td></tr>}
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
