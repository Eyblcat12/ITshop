// Chi tiết sản phẩm: ảnh, tên, giá, giá khuyến mãi, mô tả, chọn số lượng, thêm vào giỏ / mua ngay
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import api, { errorMessage, imageUrl } from '../api/client';
import { useCart } from '../context/CartContext';
import ProductCard from '../components/ProductCard';
import Loading from '../components/Loading';
import { discountPercent, formatVND } from '../utils/format';

export default function ProductDetail() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    setData(null);
    setQuantity(1);
    api.get(`/products/${slug}`)
      .then((r) => setData(r.data))
      .catch((err) => setError(errorMessage(err)));
  }, [slug]);

  if (error) return <div className="container py-5 text-center"><h4>{error}</h4><Link to="/products">Quay lại danh sách</Link></div>;
  if (!data) return <Loading />;

  const { product, related } = data;
  const percent = discountPercent(product);
  const outOfStock = product.stock === 0;

  const handleAdd = (buyNow = false) => {
    addToCart(product, quantity);
    if (buyNow) navigate('/cart');
    else toast.success(`Đã thêm ${quantity} sản phẩm vào giỏ`);
  };

  return (
    <div className="container py-4">
      <nav aria-label="breadcrumb">
        <ol className="breadcrumb">
          <li className="breadcrumb-item"><Link to="/">Trang chủ</Link></li>
          <li className="breadcrumb-item"><Link to={`/products?category=${product.Category?.slug}`}>{product.Category?.name}</Link></li>
          <li className="breadcrumb-item active text-truncate">{product.name}</li>
        </ol>
      </nav>

      <div className="card border-0 shadow-sm mb-4">
        <div className="card-body p-4">
          <div className="row g-4">
            <div className="col-md-5">
              <div className="position-relative">
                <img src={imageUrl(product.image)} alt={product.name} className="detail-img border" />
                {percent > 0 && <span className="badge bg-danger fs-6 position-absolute top-0 start-0 m-3">-{percent}%</span>}
              </div>
            </div>
            <div className="col-md-7">
              <div className="text-secondary mb-1">Thương hiệu: <b>{product.brand}</b></div>
              <h2 className="fw-bold">{product.name}</h2>
              <div className="small text-secondary mb-3">
                Đã bán {product.sold} · {outOfStock ? <span className="text-danger">Hết hàng</span> : <span className="text-success">Còn {product.stock} sản phẩm</span>}
              </div>

              <div className="bg-light rounded p-3 mb-3">
                <span className="fs-2 fw-bold text-danger me-3">{formatVND(product.salePrice || product.price)}</span>
                {product.salePrice && (
                  <>
                    <span className="text-secondary text-decoration-line-through me-2">{formatVND(product.price)}</span>
                    <span className="badge bg-danger-subtle text-danger">Tiết kiệm {formatVND(product.price - product.salePrice)}</span>
                  </>
                )}
              </div>

              <div className="d-flex align-items-center mb-3">
                <span className="me-3">Số lượng:</span>
                <div className="input-group" style={{ width: 140 }}>
                  <button type="button" className="btn btn-outline-secondary" onClick={() => setQuantity(Math.max(1, quantity - 1))}>-</button>
                  <input
                    type="number"
                    className="form-control text-center"
                    value={quantity}
                    min={1}
                    max={product.stock}
                    onChange={(e) => setQuantity(Math.max(1, Math.min(product.stock, Number(e.target.value) || 1)))}
                  />
                  <button type="button" className="btn btn-outline-secondary" onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}>+</button>
                </div>
              </div>

              <div className="d-flex gap-2 flex-wrap mb-4">
                <button type="button" className="btn btn-outline-primary btn-lg" disabled={outOfStock} onClick={() => handleAdd(false)}>
                  <i className="bi bi-cart-plus me-2" />Thêm vào giỏ
                </button>
                <button type="button" className="btn btn-danger btn-lg" disabled={outOfStock} onClick={() => handleAdd(true)}>
                  Mua ngay
                </button>
              </div>

              <ul className="list-unstyled small text-secondary mb-0">
                <li><i className="bi bi-shield-check text-success me-2" />Bảo hành chính hãng 12 tháng</li>
                <li><i className="bi bi-truck text-primary me-2" />Giao hàng nhanh toàn quốc</li>
                <li><i className="bi bi-arrow-repeat text-warning me-2" />Đổi trả trong 30 ngày nếu lỗi nhà sản xuất</li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      <div className="card border-0 shadow-sm mb-5">
        <div className="card-body p-4">
          <h5 className="fw-bold">Mô tả sản phẩm</h5>
          <p className="mb-0" style={{ whiteSpace: 'pre-line' }}>{product.description || 'Đang cập nhật.'}</p>
        </div>
      </div>

      {related.length > 0 && (
        <>
          <h4 className="section-title">Sản phẩm liên quan</h4>
          <div className="row row-cols-2 row-cols-md-4 g-3">
            {related.map((p) => <div className="col" key={p.id}><ProductCard product={p} /></div>)}
          </div>
        </>
      )}
    </div>
  );
}
