// Giỏ hàng: danh sách sản phẩm, đơn giá, số lượng, thành tiền, tổng tiền
import { Link, useNavigate } from 'react-router-dom';
import { imageUrl } from '../api/client';
import { useCart } from '../context/CartContext';
import { formatVND } from '../utils/format';

export default function Cart() {
  const {
    items, updateQuantity, removeFromCart, clearCart, totalPrice, totalQuantity,
  } = useCart();
  const navigate = useNavigate();

  if (items.length === 0) {
    return (
      <div className="container py-5 text-center">
        <i className="bi bi-cart-x display-1 text-secondary" />
        <h4 className="mt-3">Giỏ hàng của bạn đang trống</h4>
        <Link to="/products" className="btn btn-primary mt-2">Tiếp tục mua sắm</Link>
      </div>
    );
  }

  return (
    <div className="container py-4">
      <h3 className="fw-bold mb-4">Giỏ hàng ({totalQuantity} sản phẩm)</h3>
      <div className="row g-4">
        <div className="col-lg-8">
          <div className="card border-0 shadow-sm">
            <div className="table-responsive">
              <table className="table align-middle mb-0">
                <thead className="table-light">
                  <tr>
                    <th>Sản phẩm</th>
                    <th className="text-end">Đơn giá</th>
                    <th className="text-center">Số lượng</th>
                    <th className="text-end">Thành tiền</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {items.map((item) => (
                    <tr key={item.id}>
                      <td>
                        <div className="d-flex align-items-center">
                          <img src={imageUrl(item.image)} alt="" className="cart-thumb me-3" />
                          <Link to={`/products/${item.slug}`} className="text-dark fw-semibold">{item.name}</Link>
                        </div>
                      </td>
                      <td className="text-end text-nowrap">
                        <div>{formatVND(item.price)}</div>
                        {item.originalPrice > item.price && <small className="text-secondary text-decoration-line-through">{formatVND(item.originalPrice)}</small>}
                      </td>
                      <td className="text-center">
                        <div className="input-group input-group-sm justify-content-center flex-nowrap">
                          <button type="button" className="btn btn-outline-secondary" onClick={() => updateQuantity(item.id, item.quantity - 1)}>-</button>
                          <input
                            type="number"
                            className="form-control qty-input"
                            value={item.quantity}
                            onChange={(e) => updateQuantity(item.id, Number(e.target.value) || 1)}
                          />
                          <button type="button" className="btn btn-outline-secondary" onClick={() => updateQuantity(item.id, item.quantity + 1)}>+</button>
                        </div>
                        {item.quantity >= item.stock && <small className="text-warning">Tối đa {item.stock}</small>}
                      </td>
                      <td className="text-end fw-bold text-danger text-nowrap">{formatVND(item.price * item.quantity)}</td>
                      <td>
                        <button type="button" className="btn btn-sm btn-link text-danger" title="Xoá" onClick={() => removeFromCart(item.id)}>
                          <i className="bi bi-trash" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
          <div className="d-flex justify-content-between mt-3">
            <Link to="/products" className="btn btn-outline-primary"><i className="bi bi-arrow-left me-1" />Tiếp tục mua sắm</Link>
            <button type="button" className="btn btn-outline-danger" onClick={() => window.confirm('Xoá toàn bộ giỏ hàng?') && clearCart()}>
              Xoá giỏ hàng
            </button>
          </div>
        </div>

        <div className="col-lg-4">
          <div className="card border-0 shadow-sm">
            <div className="card-body">
              <h5 className="fw-bold">Tóm tắt đơn hàng</h5>
              <div className="d-flex justify-content-between my-2"><span>Tạm tính</span><span>{formatVND(totalPrice)}</span></div>
              <div className="d-flex justify-content-between my-2"><span>Phí vận chuyển</span><span className="text-success">Miễn phí</span></div>
              <hr />
              <div className="d-flex justify-content-between fs-5 fw-bold"><span>Tổng cộng</span><span className="text-danger">{formatVND(totalPrice)}</span></div>
              <button type="button" className="btn btn-danger w-100 btn-lg mt-3" onClick={() => navigate('/checkout')}>
                Tiến hành đặt hàng
              </button>
              <p className="small text-secondary mt-2 mb-0">Bạn có thể đặt hàng nhanh mà không cần tạo tài khoản.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
