// Trang tài khoản: cập nhật thông tin cá nhân, đổi mật khẩu, trạng thái Premium
import { useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import api, { errorMessage } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { formatDate } from '../utils/format';

function ProfileForm() {
  const { user, setUser } = useAuth();
  const [form, setForm] = useState({ fullName: user.fullName || '', phone: user.phone || '', address: user.address || '' });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await api.put('/auth/profile', form);
      setUser({ ...user, ...data });
      toast.success('Đã cập nhật thông tin');
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="row g-3">
      <div className="col-md-6">
        <label className="form-label">Email</label>
        <input className="form-control" value={user.email} disabled />
      </div>
      <div className="col-md-6">
        <label className="form-label">Họ tên</label>
        <input className="form-control" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} required />
      </div>
      <div className="col-md-6">
        <label className="form-label">Số điện thoại</label>
        <input className="form-control" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
      </div>
      <div className="col-md-6">
        <label className="form-label">Địa chỉ giao hàng mặc định</label>
        <input className="form-control" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
      </div>
      <div className="col-12">
        <button type="submit" className="btn btn-primary" disabled={saving}>Lưu thay đổi</button>
      </div>
    </form>
  );
}

function ChangePasswordForm() {
  const { user, refreshUser } = useAuth();
  const [form, setForm] = useState({ oldPassword: '', newPassword: '', confirm: '' });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.newPassword !== form.confirm) {
      toast.error('Mật khẩu nhập lại không khớp');
      return;
    }
    try {
      const { data } = await api.put('/auth/change-password', form);
      toast.success(data.message);
      setForm({ oldPassword: '', newPassword: '', confirm: '' });
      refreshUser();
    } catch (err) {
      toast.error(errorMessage(err));
    }
  };

  return (
    <form onSubmit={handleSubmit} style={{ maxWidth: 420 }}>
      {user.hasPassword === false && (
        <div className="alert alert-info small">Bạn đăng nhập bằng Google và chưa có mật khẩu. Hãy đặt mật khẩu để có thể đăng nhập bằng email.</div>
      )}
      {user.hasPassword !== false && (
        <div className="mb-3">
          <label className="form-label">Mật khẩu hiện tại</label>
          <input type="password" className="form-control" value={form.oldPassword} onChange={(e) => setForm({ ...form, oldPassword: e.target.value })} required />
        </div>
      )}
      <div className="mb-3">
        <label className="form-label">Mật khẩu mới</label>
        <input type="password" minLength={6} className="form-control" value={form.newPassword} onChange={(e) => setForm({ ...form, newPassword: e.target.value })} required />
      </div>
      <div className="mb-3">
        <label className="form-label">Nhập lại mật khẩu mới</label>
        <input type="password" className="form-control" value={form.confirm} onChange={(e) => setForm({ ...form, confirm: e.target.value })} required />
      </div>
      <button type="submit" className="btn btn-primary">Đổi mật khẩu</button>
    </form>
  );
}

export default function Profile() {
  const { user } = useAuth();
  const [tab, setTab] = useState('info');

  return (
    <div className="container py-4">
      <div className="row g-4">
        <div className="col-lg-3">
          <div className="card border-0 shadow-sm text-center p-3">
            {user.avatar
              ? <img src={user.avatar} alt="" className="rounded-circle mx-auto" width="90" height="90" referrerPolicy="no-referrer" />
              : <i className="bi bi-person-circle text-secondary" style={{ fontSize: 90, lineHeight: 1 }} />}
            <h5 className="fw-bold mt-2 mb-0">{user.fullName}</h5>
            <small className="text-secondary">{user.email}</small>
            {user.isPremium
              ? <div className="badge bg-warning text-dark mt-2"><i className="bi bi-gem me-1" />Premium đến {formatDate(user.premiumUntil, false)}</div>
              : <Link to="/premium" className="btn btn-sm btn-outline-warning mt-2"><i className="bi bi-gem me-1" />Nâng cấp Premium</Link>}
            <div className="list-group list-group-flush mt-3 text-start">
              <button type="button" className={`list-group-item list-group-item-action ${tab === 'info' ? 'active' : ''}`} onClick={() => setTab('info')}><i className="bi bi-person me-2" />Thông tin cá nhân</button>
              <button type="button" className={`list-group-item list-group-item-action ${tab === 'password' ? 'active' : ''}`} onClick={() => setTab('password')}><i className="bi bi-key me-2" />Đổi mật khẩu</button>
              <Link to="/my-orders" className="list-group-item list-group-item-action"><i className="bi bi-bag me-2" />Đơn hàng của tôi</Link>
            </div>
          </div>
        </div>
        <div className="col-lg-9">
          <div className="card border-0 shadow-sm">
            <div className="card-body p-4">
              <h4 className="fw-bold mb-4">{tab === 'info' ? 'Thông tin cá nhân' : 'Đổi mật khẩu'}</h4>
              {tab === 'info' ? <ProfileForm /> : <ChangePasswordForm />}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
