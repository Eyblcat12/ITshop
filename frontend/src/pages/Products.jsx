// Trang danh sách sản phẩm: tìm kiếm theo tên, lọc theo danh mục / thương hiệu / khoảng giá,
// sắp xếp và phân trang. Toàn bộ bộ lọc lưu trên URL (hook useQueryParams)
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/client';
import ProductCard from '../components/ProductCard';
import Pagination from '../components/Pagination';
import Loading from '../components/Loading';
import useQueryParams from '../hooks/useQueryParams';

// Các lựa chọn sắp xếp: value = "sort:order"
const SORT_OPTIONS = [
  { value: 'createdAt:desc', label: 'Mới nhất' },
  { value: 'sold:desc', label: 'Bán chạy' },
  { value: 'price:asc', label: 'Giá thấp → cao' },
  { value: 'price:desc', label: 'Giá cao → thấp' },
  { value: 'discount:desc', label: 'Giảm giá nhiều' },
  { value: 'name:asc', label: 'Tên A → Z' },
];

// Khoảng giá có sẵn
const PRICE_RANGES = [
  { label: 'Dưới 2 triệu', min: '', max: 2000000 },
  { label: '2 - 10 triệu', min: 2000000, max: 10000000 },
  { label: '10 - 20 triệu', min: 10000000, max: 20000000 },
  { label: '20 - 30 triệu', min: 20000000, max: 30000000 },
  { label: 'Trên 30 triệu', min: 30000000, max: '' },
];

export default function Products() {
  const [params, setParams, resetParams] = useQueryParams({ page: '1', limit: '12', sort: 'createdAt', order: 'desc' });
  const [data, setData] = useState(null);
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  // Ô nhập khoảng giá tự do
  const [priceInput, setPriceInput] = useState({ min: params.minPrice || '', max: params.maxPrice || '' });

  useEffect(() => {
    api.get('/categories').then((r) => setCategories(r.data));
    api.get('/products/brands').then((r) => setBrands(r.data));
  }, []);

  // Mỗi khi tham số trên URL thay đổi -> gọi lại API
  useEffect(() => {
    setData(null);
    api.get('/products', { params }).then((r) => setData(r.data));
    setPriceInput({ min: params.minPrice || '', max: params.maxPrice || '' });
  }, [params]);

  const currentCategory = categories.find((c) => c.slug === params.category);
  const applyPrice = (e) => {
    e.preventDefault();
    setParams({ minPrice: priceInput.min, maxPrice: priceInput.max });
  };

  return (
    <div className="container py-4">
      <nav aria-label="breadcrumb">
        <ol className="breadcrumb">
          <li className="breadcrumb-item"><Link to="/">Trang chủ</Link></li>
          <li className="breadcrumb-item active">{currentCategory ? currentCategory.name : 'Sản phẩm'}</li>
        </ol>
      </nav>

      <div className="row g-4">
        {/* ===== Cột bộ lọc ===== */}
        <aside className="col-lg-3">
          <div className="card border-0 shadow-sm">
            <div className="card-body">
              <div className="d-flex justify-content-between align-items-center mb-2">
                <h6 className="fw-bold mb-0"><i className="bi bi-funnel me-1" />Bộ lọc</h6>
                <button type="button" className="btn btn-link btn-sm p-0" onClick={resetParams}>Xoá lọc</button>
              </div>

              <div className="mb-3">
                <label className="form-label small fw-semibold">Tên sản phẩm</label>
                <input
                  className="form-control form-control-sm"
                  placeholder="Nhập tên..."
                  defaultValue={params.q || ''}
                  key={params.q || 'empty'}
                  onKeyDown={(e) => e.key === 'Enter' && setParams({ q: e.target.value.trim() })}
                  onBlur={(e) => e.target.value.trim() !== (params.q || '') && setParams({ q: e.target.value.trim() })}
                />
              </div>

              <div className="mb-3">
                <div className="small fw-semibold mb-1">Danh mục</div>
                <div className="list-group list-group-flush small">
                  <button type="button" className={`list-group-item list-group-item-action px-2 py-1 ${!params.category ? 'active' : ''}`} onClick={() => setParams({ category: '' })}>
                    Tất cả
                  </button>
                  {categories.map((c) => (
                    <button
                      type="button"
                      key={c.id}
                      className={`list-group-item list-group-item-action px-2 py-1 d-flex justify-content-between ${params.category === c.slug ? 'active' : ''}`}
                      onClick={() => setParams({ category: c.slug })}
                    >
                      <span><i className={`bi bi-${c.icon} me-2`} />{c.name}</span>
                      <span className="opacity-75">{c.productCount}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="mb-3">
                <div className="small fw-semibold mb-1">Khoảng giá</div>
                {PRICE_RANGES.map((r) => {
                  const active = String(params.minPrice || '') === String(r.min) && String(params.maxPrice || '') === String(r.max);
                  return (
                    <div className="form-check small" key={r.label}>
                      <input
                        className="form-check-input"
                        type="radio"
                        name="price"
                        id={r.label}
                        checked={active}
                        onChange={() => setParams({ minPrice: r.min, maxPrice: r.max })}
                      />
                      <label className="form-check-label" htmlFor={r.label}>{r.label}</label>
                    </div>
                  );
                })}
                <form className="d-flex gap-1 mt-2" onSubmit={applyPrice}>
                  <input type="number" min="0" className="form-control form-control-sm" placeholder="Từ" value={priceInput.min} onChange={(e) => setPriceInput({ ...priceInput, min: e.target.value })} />
                  <input type="number" min="0" className="form-control form-control-sm" placeholder="Đến" value={priceInput.max} onChange={(e) => setPriceInput({ ...priceInput, max: e.target.value })} />
                  <button className="btn btn-sm btn-primary" type="submit"><i className="bi bi-check" /></button>
                </form>
              </div>

              <div className="mb-3">
                <label className="form-label small fw-semibold">Thương hiệu</label>
                <select className="form-select form-select-sm" value={params.brand || ''} onChange={(e) => setParams({ brand: e.target.value })}>
                  <option value="">Tất cả</option>
                  {brands.map((b) => <option key={b} value={b}>{b}</option>)}
                </select>
              </div>

              <div className="form-check form-switch small">
                <input
                  className="form-check-input"
                  type="checkbox"
                  id="onSale"
                  checked={params.onSale === 'true'}
                  onChange={(e) => setParams({ onSale: e.target.checked ? 'true' : '' })}
                />
                <label className="form-check-label" htmlFor="onSale">Chỉ sản phẩm khuyến mãi</label>
              </div>
            </div>
          </div>
        </aside>

        {/* ===== Danh sách sản phẩm ===== */}
        <section className="col-lg-9">
          <div className="d-flex flex-wrap justify-content-between align-items-center mb-3 gap-2">
            <div>
              <h4 className="fw-bold mb-0">{currentCategory ? currentCategory.name : 'Tất cả sản phẩm'}</h4>
              {params.q && <small className="text-secondary">Kết quả tìm kiếm cho “{params.q}”</small>}
              {data && <small className="text-secondary ms-2">({data.pagination.total} sản phẩm)</small>}
            </div>
            <div className="d-flex gap-2 align-items-center">
              <label className="small text-nowrap">Sắp xếp:</label>
              <select
                className="form-select form-select-sm"
                value={`${params.sort}:${params.order}`}
                onChange={(e) => {
                  const [sort, order] = e.target.value.split(':');
                  setParams({ sort, order });
                }}
              >
                {SORT_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
              <select className="form-select form-select-sm" style={{ width: 90 }} value={params.limit} onChange={(e) => setParams({ limit: e.target.value })}>
                {[8, 12, 24].map((n) => <option key={n} value={n}>{n}/trang</option>)}
              </select>
            </div>
          </div>

          {!data ? <Loading /> : data.items.length === 0 ? (
            <div className="text-center py-5 text-secondary">
              <i className="bi bi-search fs-1 d-block mb-2" />
              Không tìm thấy sản phẩm phù hợp.
            </div>
          ) : (
            <>
              <div className="row row-cols-2 row-cols-md-3 row-cols-xl-4 g-3">
                {data.items.map((p) => <div className="col" key={p.id}><ProductCard product={p} /></div>)}
              </div>
              <Pagination pagination={data.pagination} onChange={(page) => setParams({ page }, { resetPage: false })} />
            </>
          )}
        </section>
      </div>
    </div>
  );
}
