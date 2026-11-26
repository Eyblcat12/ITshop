// Trang thanh toán GIẢ LẬP - chỉ dùng khi backend chưa cấu hình VNPay sandbox.
// Cho phép demo đầy đủ luồng: tạo giao dịch -> thanh toán -> cập nhật kết quả.
import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import api, { errorMessage } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { formatVND } from '../utils/format';

export default function PaymentMock() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { refreshUser } = useAuth();
  const [loading, setLoading] = useState(false);
  const txnRef = searchParams.get('txnRef');

  const confirm = async (success) => {
    setLoading(true);
    try {
      const { data } = await api.post('/payments/mock-confirm', { txnRef, success });
      await refreshUser();
      navigate(data.redirect);
    } catch (err) {
      toast.error(errorMessage(err));
      setLoading(false);
    }
  };

  return (
    <div className="container py-5">
      <div className="card border-0 shadow mx-auto" style={{ maxWidth: 460 }}>
        <div className="card-header bg-danger text-white fw-bold"><i className="bi bi-credit-card me-2" />Cổng thanh toán (giả lập VNPay)</div>
        <div className="card-body">
          <div className="alert alert-warning small">Đây là trang giả lập vì server chưa cấu hình <code>VNP_TMN_CODE</code> / <code>VNP_HASH_SECRET</code>.</div>
          <div className="mb-2">Mã giao dịch: <b>{txnRef}</b></div>
          <div className="mb-2">Nội dung: {searchParams.get('info')}</div>
          <div className="fs-4 fw-bold text-danger mb-3">{formatVND(searchParams.get('amount'))}</div>
          <div className="d-flex gap-2">
            <button type="button" className="btn btn-success flex-fill" disabled={loading} onClick={() => confirm(true)}>Thanh toán thành công</button>
            <button type="button" className="btn btn-outline-danger flex-fill" disabled={loading} onClick={() => confirm(false)}>Huỷ giao dịch</button>
          </div>
        </div>
      </div>
    </div>
  );
}
