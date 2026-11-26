// Chi tiết đơn của khách: xem trạng thái, huỷ đơn (khi chưa giao), thanh toán lại VNPay
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import api, { errorMessage } from '../api/client';
import OrderView from '../components/OrderView';
import Loading from '../components/Loading';

export default function MyOrderDetail() {
  const { code } = useParams();
  const [order, setOrder] = useState(null);
  const [error, setError] = useState('');

  const load = () => api.get(`/orders/my/${code}`).then((r) => setOrder(r.data)).catch((err) => setError(errorMessage(err)));
  useEffect(() => { load(); }, [code]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleCancel = async () => {
    if (!window.confirm('Bạn chắc chắn muốn huỷ đơn hàng này?')) return;
    try {
      const { data } = await api.put(`/orders/my/${code}/cancel`);
      toast.success(data.message);
      load();
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  const handlePay = async () => {
    try {
      const { data } = await api.post(`/payments/order/${code}`);
      window.location.href = data.paymentUrl;
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  if (error) return <div className="container py-5 text-center">{error}</div>;
  if (!order) return <Loading />;

  const canCancel = ['pending', 'preparing'].includes(order.status);
  const canPay = order.paymentMethod === 'VNPAY' && order.paymentStatus !== 'paid' && order.status !== 'cancelled';

  return (
    <div className="container py-4">
      <div className="d-flex flex-wrap justify-content-between align-items-center mb-3 gap-2">
        <div>
          <Link to="/my-orders" className="small"><i className="bi bi-arrow-left" /> Đơn hàng của tôi</Link>
          <h3 className="fw-bold mb-0">Đơn hàng #{order.code}</h3>
        </div>
        <div className="d-flex gap-2">
          {canPay && <button type="button" className="btn btn-primary" onClick={handlePay}><i className="bi bi-credit-card me-1" />Thanh toán VNPay</button>}
          {canCancel && <button type="button" className="btn btn-outline-danger" onClick={handleCancel}><i className="bi bi-x-circle me-1" />Huỷ đơn hàng</button>}
        </div>
      </div>
      <OrderView order={order} />
    </div>
  );
}
