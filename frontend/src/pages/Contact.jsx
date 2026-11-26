// Trang liên hệ: thông tin cửa hàng + form gửi liên hệ (lưu DB và gửi email xác nhận)
import { useState } from 'react';
import toast from 'react-hot-toast';
import api, { errorMessage } from '../api/client';
import { useAuth } from '../context/AuthContext';

export default function Contact() {
  const { user } = useAuth();
  const [form, setForm] = useState({
    name: user?.fullName || '', email: user?.email || '', phone: user?.phone || '', subject: '', message: '',
  });
  const [sending, setSending] = useState(false);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSending(true);
    try {
      const { data } = await api.post('/contacts', form);
      toast.success(data.message);
      setForm({ ...form, subject: '', message: '' });
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="container py-5">
      <h1 className="fw-bold mb-4">Liên hệ với chúng tôi</h1>
      <div className="row g-4">
        <div className="col-lg-5">
          <div className="card border-0 shadow-sm h-100">
            <div className="card-body">
              <h5 className="fw-bold mb-3">Thông tin cửa hàng</h5>
              <ul className="list-unstyled">
                <li className="mb-3 d-flex"><i className="bi bi-geo-alt-fill text-primary fs-5 me-3" /><span>97 Man Thiện, Phường Hiệp Phú, TP. Thủ Đức, TP.HCM</span></li>
                <li className="mb-3 d-flex"><i className="bi bi-telephone-fill text-primary fs-5 me-3" /><span>Hotline: 1900 1234 (8:00 - 21:00)</span></li>
                <li className="mb-3 d-flex"><i className="bi bi-envelope-fill text-primary fs-5 me-3" /><span>support@itshop.vn</span></li>
                <li className="mb-3 d-flex"><i className="bi bi-clock-fill text-primary fs-5 me-3" /><span>Thứ 2 - Chủ nhật: 8:00 - 21:00</span></li>
              </ul>
              <iframe
                title="Bản đồ"
                className="w-100 rounded"
                height="240"
                loading="lazy"
                src="https://maps.google.com/maps?q=97%20Man%20Thien%20Thu%20Duc&z=15&output=embed"
                style={{ border: 0 }}
              />
            </div>
          </div>
        </div>
        <div className="col-lg-7">
          <div className="card border-0 shadow-sm">
            <div className="card-body">
              <h5 className="fw-bold mb-3">Gửi tin nhắn</h5>
              <form onSubmit={handleSubmit}>
                <div className="row g-3">
                  <div className="col-md-6">
                    <label className="form-label">Họ tên *</label>
                    <input name="name" className="form-control" value={form.name} onChange={onChange} required />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label">Email *</label>
                    <input name="email" type="email" className="form-control" value={form.email} onChange={onChange} required />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label">Số điện thoại</label>
                    <input name="phone" className="form-control" value={form.phone} onChange={onChange} />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label">Chủ đề</label>
                    <input name="subject" className="form-control" value={form.subject} onChange={onChange} />
                  </div>
                  <div className="col-12">
                    <label className="form-label">Nội dung *</label>
                    <textarea name="message" rows="5" className="form-control" value={form.message} onChange={onChange} required />
                  </div>
                </div>
                <button type="submit" className="btn btn-primary mt-3" disabled={sending}>
                  {sending ? <span className="spinner-border spinner-border-sm me-2" /> : <i className="bi bi-send me-2" />}
                  Gửi liên hệ
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
