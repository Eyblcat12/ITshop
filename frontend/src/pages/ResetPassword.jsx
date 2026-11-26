// Đặt lại mật khẩu từ link trong email (?token=...)
import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import api, { errorMessage } from '../api/client';

export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (password !== confirm) {
      toast.error('Mật khẩu nhập lại không khớp');
      return;
    }
    setLoading(true);
    try {
      const { data } = await api.post('/auth/reset-password', { token: searchParams.get('token'), password });
      toast.success(data.message);
      navigate('/login');
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container py-5">
      <div className="card border-0 shadow-sm mx-auto auth-card">
        <div className="card-body p-4">
          <h3 className="fw-bold text-center mb-3">Đặt lại mật khẩu</h3>
          <form onSubmit={handleSubmit}>
            <input type="password" minLength={6} className="form-control mb-2" placeholder="Mật khẩu mới" value={password} onChange={(e) => setPassword(e.target.value)} required />
            <input type="password" className="form-control mb-3" placeholder="Nhập lại mật khẩu mới" value={confirm} onChange={(e) => setConfirm(e.target.value)} required />
            <button type="submit" className="btn btn-primary w-100" disabled={loading}>Xác nhận</button>
          </form>
          <p className="text-center small mt-3 mb-0"><Link to="/login">Quay lại đăng nhập</Link></p>
        </div>
      </div>
    </div>
  );
}
