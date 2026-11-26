// Đăng ký tài khoản thành viên (gửi email chào mừng)
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import api, { errorMessage } from '../api/client';
import { useAuth } from '../context/AuthContext';
import GoogleLoginButton, { googleEnabled } from '../components/GoogleLoginButton';

export default function Register() {
  const { saveSession } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    fullName: '', email: '', phone: '', address: '', password: '', confirm: '',
  });
  const [loading, setLoading] = useState(false);
  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password !== form.confirm) {
      toast.error('Mật khẩu nhập lại không khớp');
      return;
    }
    setLoading(true);
    try {
      const { confirm, ...payload } = form;
      const { data } = await api.post('/auth/register', payload);
      saveSession(data);
      toast.success('Đăng ký thành công!');
      navigate('/');
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container py-5">
      <div className="card border-0 shadow-sm mx-auto" style={{ maxWidth: 560 }}>
        <div className="card-body p-4">
          <h3 className="fw-bold text-center mb-4">Đăng ký tài khoản</h3>
          <form onSubmit={handleSubmit} className="row g-3">
            <div className="col-12">
              <label className="form-label">Họ tên *</label>
              <input name="fullName" className="form-control" value={form.fullName} onChange={onChange} required />
            </div>
            <div className="col-md-6">
              <label className="form-label">Email *</label>
              <input name="email" type="email" className="form-control" value={form.email} onChange={onChange} required />
            </div>
            <div className="col-md-6">
              <label className="form-label">Số điện thoại</label>
              <input name="phone" className="form-control" value={form.phone} onChange={onChange} />
            </div>
            <div className="col-12">
              <label className="form-label">Địa chỉ</label>
              <input name="address" className="form-control" value={form.address} onChange={onChange} />
            </div>
            <div className="col-md-6">
              <label className="form-label">Mật khẩu * (≥ 6 ký tự)</label>
              <input name="password" type="password" minLength={6} className="form-control" value={form.password} onChange={onChange} required />
            </div>
            <div className="col-md-6">
              <label className="form-label">Nhập lại mật khẩu *</label>
              <input name="confirm" type="password" className="form-control" value={form.confirm} onChange={onChange} required />
            </div>
            <div className="col-12">
              <button type="submit" className="btn btn-primary w-100" disabled={loading}>
                {loading && <span className="spinner-border spinner-border-sm me-2" />}
                Đăng ký
              </button>
            </div>
          </form>
          {googleEnabled && (
            <>
              <div className="text-center text-secondary small my-3">hoặc</div>
              <GoogleLoginButton onSuccess={() => navigate('/')} />
            </>
          )}
          <p className="text-center small mt-4 mb-0">Đã có tài khoản? <Link to="/login">Đăng nhập</Link></p>
        </div>
      </div>
    </div>
  );
}
