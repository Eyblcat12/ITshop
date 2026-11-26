// Đặt hàng: nhập tên, SĐT, địa chỉ (không cần tài khoản). Nếu đã đăng nhập thì tự điền và đơn gắn với tài khoản.
import { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import api, { errorMessage, imageUrl } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { formatVND } from '../utils/format';

export default function Checkout() {
  const { user } = useAuth();
  const { items, totalPrice, clearCart } = useCart();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    customerName: '', phone: '', email: '', address: '', note: '', paymentMethod: 'COD',
  });
  const [premiumPercent, setPremiumPercent] = useState(0);
  const [onlinePayment, setOnlinePayment] = useState(true); // false khi server chưa có cổng thanh toán
  const [submitting, setSubmitting] = useState(false);

  // Tự điền thông tin nếu đã đăng nhập
  useEffect(() => {
    if (user) {
      setForm((f) => ({
        ...f, customerName: user.fullName || '', phone: user.phone || '', email: user.email || '', address: user.address || '',
      }));
    }
  }, [user]);

  useEffect(() => {
    api.get('/payments/premium-info').then((r) => {
      if (user?.isPremium) setPremiumPercent(r.data.discountPercent);
      setOnlinePayment(r.data.gateway !== 'none');
    });
  }, [user]);

  if (items.length === 0 && !submitting) return <Navigate to="/cart" replace />;

  const discount = Math.round((totalPrice * premiumPercent) / 100);
  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!/^0\d{9,10}$/.test(form.phone)) {
      toast.error('Số điện thoại không hợp lệ (10-11 số, bắt đầu bằng 0)');
      return;
    }
    setSubmitting(true);
    try {
      // Chỉ gửi id + số lượng, giá do server tự tính
      const payload = { ...form, items: items.map((i) => ({ productId: i.id, quantity: i.quantity })) };
      const { data } = await api.post('/orders', payload);
      clearCart();
      if (data.paymentUrl) {
        window.location.href = data.paymentUrl; // chuyển sang trang thanh toán VNPay
        return;
      }
      navigate(`/order-success/${data.order.code}`, { state: { order: data.order } });
    } catch (err) {
      toast.error(errorMessage(err));
      setSubmitting(false);
    }
  };

  return (
    <div className="container py-4">
      <h3 className="fw-bold mb-4">Thông tin đặt hàng</h3>
      {!user && (
        <div className="alert alert-info">
          Bạn đang đặt hàng không cần tài khoản. <Link to="/login?redirect=/checkout">Đăng nhập</Link> để lưu lịch sử mua hàng
          và theo dõi đơn dễ dàng hơn.
        </div>
      )}
      <form className="row g-4" onSubmit={handleSubmit}>
        <div className="col-lg-7">
          <div className="card border-0 shadow-sm">
            <div className="card-body">
              <h5 className="fw-bold mb-3">Người nhận</h5>
              <div className="row g-3">
                <div className="col-md-6">
                  <label className="form-label">Họ tên *</label>
                  <input name="customerName" className="form-control" value={form.customerName} onChange={onChange} required />
                </div>
                <div className="col-md-6">
                  <label className="form-label">Số điện thoại *</label>
                  <input name="phone" className="form-control" value={form.phone} onChange={onChange} required placeholder="0901234567" />
                </div>
                <div className="col-12">
                  <label className="form-label">Email (nhận xác nhận đơn hàng)</label>
                  <input name="email" type="email" className="form-control" value={form.email} onChange={onChange} />
                </div>
                <div className="col-12">
                  <label className="form-label">Địa chỉ giao hàng *</label>
                  <input name="address" className="form-control" value={form.address} onChange={onChange} required placeholder="Số nhà, đường, phường/xã, quận/huyện, tỉnh/thành" />
                </div>
                <div className="col-12">
                  <label className="form-label">Ghi chú</label>
                  <textarea name="note" rows="2" className="form-control" value={form.note} onChange={onChange} />
                </div>
              </div>

              <h5 className="fw-bold mt-4 mb-3">Phương thức thanh toán</h5>
              {[
                { value: 'COD', icon: 'cash-coin', label: 'Thanh toán khi nhận hàng (COD)' },
                { value: 'VNPAY', icon: 'credit-card-2-front', label: 'Thanh toán online qua VNPay (ATM / Visa / QR)' },
              ].filter((m) => m.value === 'COD' || onlinePayment).map((m) => (
                <label key={m.value} className={`d-flex align-items-center border rounded p-3 mb-2 ${form.paymentMethod === m.value ? 'border-primary bg-primary-subtle' : ''}`} style={{ cursor: 'pointer' }}>
                  <input type="radio" className="form-check-input me-3 mt-0" name="paymentMethod" value={m.value} checked={form.paymentMethod === m.value} onChange={onChange} />
                  <i className={`bi bi-${m.icon} fs-4 me-2 text-primary`} />
                  {m.label}
                </label>
              ))}
            </div>
          </div>
        </div>

        <div className="col-lg-5">
          <div className="card border-0 shadow-sm">
            <div className="card-body">
              <h5 className="fw-bold mb-3">Đơn hàng ({items.length} sản phẩm)</h5>
              {items.map((i) => (
                <div key={i.id} className="d-flex align-items-center mb-2">
                  <img src={imageUrl(i.image)} alt="" className="cart-thumb me-2" style={{ width: 48, height: 48 }} />
                  <div className="flex-grow-1 small">
                    <div className="fw-semibold">{i.name}</div>
                    <div className="text-secondary">{formatVND(i.price)} x {i.quantity}</div>
                  </div>
                  <div className="small fw-bold text-nowrap">{formatVND(i.price * i.quantity)}</div>
                </div>
              ))}
              <hr />
              <div className="d-flex justify-content-between"><span>Tạm tính</span><span>{formatVND(totalPrice)}</span></div>
              {discount > 0 && (
                <div className="d-flex justify-content-between text-success">
                  <span><i className="bi bi-gem me-1" />Giảm Premium ({premiumPercent}%)</span>
                  <span>-{formatVND(discount)}</span>
                </div>
              )}
              <div className="d-flex justify-content-between"><span>Phí vận chuyển</span><span className="text-success">Miễn phí</span></div>
              <hr />
              <div className="d-flex justify-content-between fs-5 fw-bold"><span>Tổng cộng</span><span className="text-danger">{formatVND(totalPrice - discount)}</span></div>
              <button type="submit" className="btn btn-danger btn-lg w-100 mt-3" disabled={submitting}>
                {submitting && <span className="spinner-border spinner-border-sm me-2" />}
                Đặt hàng
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
