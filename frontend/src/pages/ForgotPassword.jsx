// Quên mật khẩu: gửi email chứa link đặt lại mật khẩu
import { useState } from 'react';
import { Link } from 'react-router-dom';
import api, { errorMessage } from '../api/client';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const { data } = await api.post('/auth/forgot-password', { email });
      setMessage(data.message);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container py-5">
      <div className="card border-0 shadow-sm mx-auto auth-card">
        <div className="card-body p-4">
          <h3 className="fw-bold text-center mb-3">Quên mật khẩu</h3>
          {message ? (
            <div className="alert alert-success">{message}</div>
          ) : (
            <form onSubmit={handleSubmit}>
              <p className="text-secondary small">Nhập email đã đăng ký, chúng tôi sẽ gửi link đặt lại mật khẩu cho bạn.</p>
              {error && <div className="alert alert-danger">{error}</div>}
              <input type="email" className="form-control mb-3" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required />
              <button type="submit" className="btn btn-primary w-100" disabled={loading}>
                {loading && <span className="spinner-border spinner-border-sm me-2" />}
                Gửi link đặt lại mật khẩu
              </button>
            </form>
          )}
          <p className="text-center small mt-3 mb-0"><Link to="/login">Quay lại đăng nhập</Link></p>
        </div>
      </div>
    </div>
  );
}
