// Gói thành viên Premium: thanh toán qua VNPay để được giảm giá mọi đơn hàng
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import api, { errorMessage } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { formatDate, formatVND } from '../utils/format';

export default function Premium() {
  const { user } = useAuth();
  const [info, setInfo] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.get('/payments/premium-info').then((r) => setInfo(r.data));
  }, []);

  const handleBuy = async () => {
    setLoading(true);
    try {
      const { data } = await api.post('/payments/premium');
      window.location.href = data.paymentUrl; // chuyển sang cổng thanh toán
    } catch (err) {
      toast.error(errorMessage(err));
      setLoading(false);
    }
  };

  const benefits = info ? [
    `Giảm ${info.discountPercent}% cho tất cả đơn hàng`,
    'Ưu tiên xử lý và giao hàng nhanh',
    'Hỗ trợ kỹ thuật riêng 24/7',
    'Nhận thông báo khuyến mãi sớm nhất',
  ] : [];

  return (
    <div className="container py-5">
      <div className="premium-card p-4 p-md-5 mx-auto" style={{ maxWidth: 760 }}>
        <div className="text-center">
          <i className="bi bi-gem display-3 text-warning" />
          <h1 className="fw-bold mt-2">ITshop Premium</h1>
          <p className="opacity-75">Trở thành thành viên Premium để nhận ưu đãi khi mua sắm</p>
        </div>
        {info && (
          <div className="row align-items-center g-4 mt-2">
            <div className="col-md-6">
              <ul className="list-unstyled fs-6">
                {benefits.map((b) => <li key={b} className="mb-2"><i className="bi bi-check-circle-fill text-warning me-2" />{b}</li>)}
              </ul>
            </div>
            <div className="col-md-6 text-center">
              <div className="bg-white text-dark rounded-4 p-4">
                <div className="text-secondary">Chỉ</div>
                <div className="display-6 fw-bold text-primary">{formatVND(info.price)}</div>
                <div className="text-secondary mb-3">/ {info.days} ngày</div>
                {user?.isPremium && (
                  <div className="alert alert-success small py-2">Bạn đang là Premium đến <b>{formatDate(user.premiumUntil, false)}</b>. Mua thêm sẽ được cộng dồn.</div>
                )}
                {info.gateway === 'none' ? (
                  <div className="alert alert-secondary small mb-0">Thanh toán online đang tạm ngưng, vui lòng quay lại sau.</div>
                ) : user ? (
                  <button type="button" className="btn btn-warning btn-lg w-100 fw-semibold" onClick={handleBuy} disabled={loading}>
                    {loading && <span className="spinner-border spinner-border-sm me-2" />}
                    {user.isPremium ? 'Gia hạn Premium' : 'Nâng cấp ngay'}
                  </button>
                ) : (
                  <Link to="/login?redirect=/premium" className="btn btn-warning btn-lg w-100">Đăng nhập để nâng cấp</Link>
                )}
                <div className="small text-secondary mt-2">
                  {info.gateway === 'vnpay' && 'Thanh toán qua VNPay'}
                  {info.gateway === 'mock' && 'Thanh toán qua VNPay (chế độ giả lập)'}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
