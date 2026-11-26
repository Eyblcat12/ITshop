// Form thêm / sửa sản phẩm. Ảnh: upload file hoặc dán link ảnh.
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import api, { errorMessage, imageUrl } from '../../api/client';
import Loading from '../../components/Loading';

const EMPTY = {
  name: '', brand: '', categoryId: '', price: '', salePrice: '', stock: 0, description: '', image: '', isActive: true,
};

export default function ProductForm() {
  const { id } = useParams(); // không có id = thêm mới
  const navigate = useNavigate();
  const [form, setForm] = useState(EMPTY);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState('');
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(Boolean(id));
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get('/categories').then((r) => setCategories(r.data));
    if (id) {
      api.get(`/admin/products/${id}`).then(({ data }) => {
        setForm({ ...EMPTY, ...data, salePrice: data.salePrice ?? '', brand: data.brand ?? '', image: data.image ?? '' });
        setPreview(imageUrl(data.image));
        setLoading(false);
      });
    }
  }, [id]);

  const onChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm({ ...form, [name]: type === 'checkbox' ? checked : value });
    if (name === 'image' && !file) setPreview(value ? imageUrl(value) : '');
  };

  const onFile = (e) => {
    const f = e.target.files[0];
    setFile(f || null);
    setPreview(f ? URL.createObjectURL(f) : imageUrl(form.image));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    // Gửi multipart/form-data để upload được file ảnh
    const fd = new FormData();
    ['name', 'brand', 'categoryId', 'price', 'salePrice', 'stock', 'description', 'image', 'isActive']
      .forEach((k) => fd.append(k, form[k] ?? ''));
    if (file) fd.append('imageFile', file);
    try {
      if (id) await api.put(`/admin/products/${id}`, fd);
      else await api.post('/admin/products', fd);
      toast.success(id ? 'Đã cập nhật sản phẩm' : 'Đã thêm sản phẩm');
      navigate('/admin/products');
    } catch (err) {
      toast.error(errorMessage(err));
      setSaving(false);
    }
  };

  if (loading) return <Loading />;

  return (
    <>
      <Link to="/admin/products" className="small"><i className="bi bi-arrow-left" /> Danh sách sản phẩm</Link>
      <h4 className="fw-bold mb-3">{id ? 'Sửa sản phẩm' : 'Thêm sản phẩm'}</h4>
      <form className="row g-3" onSubmit={handleSubmit}>
        <div className="col-lg-8">
          <div className="card border-0 shadow-sm">
            <div className="card-body row g-3">
              <div className="col-12">
                <label className="form-label">Tên sản phẩm *</label>
                <input name="name" className="form-control" value={form.name} onChange={onChange} required />
              </div>
              <div className="col-md-6">
                <label className="form-label">Danh mục *</label>
                <select name="categoryId" className="form-select" value={form.categoryId} onChange={onChange} required>
                  <option value="">-- Chọn danh mục --</option>
                  {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div className="col-md-6">
                <label className="form-label">Thương hiệu</label>
                <input name="brand" className="form-control" value={form.brand} onChange={onChange} />
              </div>
              <div className="col-md-4">
                <label className="form-label">Giá bán (₫) *</label>
                <input name="price" type="number" min="1" className="form-control" value={form.price} onChange={onChange} required />
              </div>
              <div className="col-md-4">
                <label className="form-label">Giá khuyến mãi (₫)</label>
                <input name="salePrice" type="number" min="1" className="form-control" value={form.salePrice} onChange={onChange} placeholder="Bỏ trống nếu không giảm" />
              </div>
              <div className="col-md-4">
                <label className="form-label">Tồn kho *</label>
                <input name="stock" type="number" min="0" className="form-control" value={form.stock} onChange={onChange} required />
              </div>
              <div className="col-12">
                <label className="form-label">Mô tả</label>
                <textarea name="description" rows="6" className="form-control" value={form.description} onChange={onChange} />
              </div>
              <div className="col-12 form-check form-switch ms-2">
                <input className="form-check-input" type="checkbox" id="isActive" name="isActive" checked={form.isActive} onChange={onChange} />
                <label className="form-check-label" htmlFor="isActive">Hiển thị trên website</label>
              </div>
            </div>
          </div>
        </div>
        <div className="col-lg-4">
          <div className="card border-0 shadow-sm">
            <div className="card-body">
              <label className="form-label fw-semibold">Ảnh sản phẩm</label>
              <img src={preview || '/no-image.svg'} alt="" className="detail-img border mb-2" />
              <input type="file" accept="image/*" className="form-control form-control-sm mb-2" onChange={onFile} />
              <input name="image" className="form-control form-control-sm" placeholder="hoặc dán link ảnh (https://...)" value={form.image} onChange={onChange} disabled={Boolean(file)} />
            </div>
          </div>
          <button type="submit" className="btn btn-primary w-100 mt-3" disabled={saving}>
            {saving && <span className="spinner-border spinner-border-sm me-2" />}
            <i className="bi bi-save me-1" />Lưu sản phẩm
          </button>
        </div>
      </form>
    </>
  );
}
