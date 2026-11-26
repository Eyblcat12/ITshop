// Tra cứu đơn hàng cho khách không có tài khoản (mã đơn + số điện thoại)
import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import api, { errorMessage } from '../api/client';
import OrderView from '../components/OrderView';

export default function TrackOrder() {
  const [searchParams] = useSearchParams();
  const [code, setCode] = useState(searchParams.get('code') || '');
  const [phone, setPhone] = useState('');
  const [order, setOrder] = useState(null);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setOrder(null);
    try {
      const { data } = await api.get('/orders/track', { params: { code: code.trim(), phone: phone.trim() } });
      setOrder(data);
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  return (
    <div className="container py-5">
      <h3 className="fw-bold mb-4">Tra cứu đơn hàng</h3>
      <form className="card border-0 shadow-sm mb-4" onSubmit={handleSubmit}>
        <div className="card-body row g-2 align-items-end">
          <div className="col-md-5">
            <label className="form-label">Mã đơn hàng</label>
            <input className="form-control" value={code} onChange={(e) => setCode(e.target.value)} placeholder="VD: DH241126A3F9" required />
          </div>
          <div className="col-md-5">
            <label className="form-label">Số điện thoại đặt hàng</label>
            <input className="form-control" value={phone} onChange={(e) => setPhone(e.target.value)} required />
          </div>
          <div className="col-md-2"><button className="btn btn-primary w-100" type="submit"><i className="bi bi-search me-1" />Tra cứu</button></div>
        </div>
      </form>
      {error && <div className="alert alert-warning">{error}</div>}
      {order && <OrderView order={order} />}
    </div>
  );
}
