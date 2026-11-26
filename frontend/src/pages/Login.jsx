// Đăng nhập khách hàng: email/mật khẩu hoặc Google
import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import api, { errorMessage } from '../api/client';
import { useAuth } from '../context/AuthContext';
import GoogleLoginButton, { googleEnabled } from '../components/GoogleLoginButton';

export default function Login() {
  const { saveSession } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirect = searchParams.get('redirect') || '/';
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.post('/auth/login', form);
      saveSession(data);
      toast.success(`Xin chào ${data.user.fullName}`);
      navigate(redirect);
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
          <h3 className="fw-bold text-center mb-4">Đăng nhập</h3>
          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label className="form-label">Email</label>
              <input type="email" className="form-control" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required autoFocus />
            </div>
            <div className="mb-2">
              <label className="form-label">Mật khẩu</label>
              <input type="password" className="form-control" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
            </div>
            <div className="text-end mb-3"><Link to="/forgot-password" className="small">Quên mật khẩu?</Link></div>
            <button type="submit" className="btn btn-primary w-100" disabled={loading}>
              {loading && <span className="spinner-border spinner-border-sm me-2" />}
              Đăng nhập
            </button>
          </form>
          {googleEnabled && (
            <>
              <div className="text-center text-secondary small my-3">hoặc</div>
              <GoogleLoginButton onSuccess={() => navigate(redirect)} />
            </>
          )}
          <p className="text-center small mt-4 mb-0">Chưa có tài khoản? <Link to="/register">Đăng ký ngay</Link></p>
        </div>
      </div>
    </div>
  );
}
