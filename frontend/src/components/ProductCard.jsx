// Thẻ hiển thị 1 sản phẩm trong danh sách
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { imageUrl } from '../api/client';
import { useCart } from '../context/CartContext';
import { discountPercent, formatVND } from '../utils/format';

export default function ProductCard({ product }) {
  const { addToCart } = useCart();
  const percent = discountPercent(product);
  const outOfStock = product.stock === 0;

  const handleAdd = () => {
    addToCart(product, 1);
    toast.success('Đã thêm vào giỏ hàng');
  };

  return (
    <div className="card product-card h-100 border-0 shadow-sm">
      <Link to={`/products/${product.slug}`} className="position-relative d-block product-thumb">
        <img src={imageUrl(product.image)} alt={product.name} className="card-img-top" loading="lazy" />
        {percent > 0 && <span className="badge bg-danger position-absolute top-0 start-0 m-2">-{percent}%</span>}
        {outOfStock && <span className="badge bg-secondary position-absolute top-0 end-0 m-2">Hết hàng</span>}
      </Link>
      <div className="card-body d-flex flex-column">
        <small className="text-secondary">{product.brand}</small>
        <Link to={`/products/${product.slug}`} className="product-name text-decoration-none text-dark fw-semibold mb-2">
          {product.name}
        </Link>
        <div className="mt-auto">
          <div className="fw-bold text-danger fs-6">{formatVND(product.salePrice || product.price)}</div>
          <div className="small text-secondary text-decoration-line-through" style={{ minHeight: 20 }}>
            {product.salePrice ? formatVND(product.price) : ''}
          </div>
          <button type="button" className="btn btn-outline-primary btn-sm w-100 mt-2" onClick={handleAdd} disabled={outOfStock}>
            <i className="bi bi-cart-plus me-1" />
            {outOfStock ? 'Hết hàng' : 'Thêm vào giỏ'}
          </button>
        </div>
      </div>
    </div>
  );
}
