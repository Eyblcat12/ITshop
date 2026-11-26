// Trang giới thiệu cửa hàng và đội ngũ phát triển
import { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';

// Thành viên nhóm - sửa vai trò / mô tả cho đúng với phân công của nhóm
const TEAM = [
  { name: 'Trần Tấn Nhật', studentId: 'N23DCAT053', email: 'n23dcat053@student.ptithcm.edu.vn', role: 'Thành viên', color: '#0d6efd' },
  { name: 'Ngô Đức Tú', studentId: 'N23DCAT073', email: 'n23dcat073@student.ptithcm.edu.vn', role: 'Thành viên', color: '#6f42c1' },
  { name: 'Hồ Ngọc Đức', studentId: 'N23DCAT012', email: 'n23dcat012@student.ptithcm.edu.vn', role: 'Thành viên', color: '#d63384' },
];

// Lấy chữ cái đầu của tên để làm avatar
const initials = (name) => name.split(' ').slice(-2).map((w) => w[0]).join('');

const STATS = [
  { value: '30+', label: 'Thương hiệu' },
  { value: '10.000+', label: 'Khách hàng' },
  { value: '24/7', label: 'Hỗ trợ' },
  { value: '100%', label: 'Chính hãng' },
];

export default function About() {
  const { hash } = useLocation();
  useEffect(() => {
    if (hash) document.querySelector(hash)?.scrollIntoView({ behavior: 'smooth' });
  }, [hash]);

  return (
    <div className="container py-5">
      <div className="row align-items-center g-4 mb-5">
        <div className="col-lg-6">
          <h1 className="fw-bold mb-3">Về ITshop</h1>
          <p className="lead text-secondary">
            ITshop là website thương mại điện tử chuyên cung cấp các thiết bị công nghệ chính hãng:
            laptop, điện thoại, máy tính bảng, tai nghe, đồng hồ thông minh và phụ kiện.
          </p>
          <p>
            Chúng tôi mong muốn mang lại trải nghiệm mua sắm nhanh chóng, minh bạch về giá và an tâm về chất lượng.
            Khách hàng có thể đặt hàng nhanh không cần tài khoản, hoặc đăng ký thành viên để theo dõi đơn hàng
            và nhận ưu đãi Premium.
          </p>
          <Link to="/products" className="btn btn-primary">Khám phá sản phẩm</Link>
        </div>
        <div className="col-lg-6">
          <div className="row g-3">
            {STATS.map((s) => (
              <div className="col-6" key={s.label}>
                <div className="card border-0 shadow-sm text-center py-4">
                  <div className="display-6 fw-bold text-primary">{s.value}</div>
                  <div className="text-secondary">{s.label}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="row g-4 mb-5">
        {[
          { icon: 'bullseye', title: 'Sứ mệnh', text: 'Đưa công nghệ chính hãng đến gần hơn với mọi người với mức giá hợp lý.' },
          { icon: 'eye', title: 'Tầm nhìn', text: 'Trở thành địa chỉ mua sắm thiết bị công nghệ trực tuyến được tin cậy.' },
          { icon: 'heart', title: 'Giá trị cốt lõi', text: 'Trung thực - Tận tâm - Nhanh chóng - Luôn đặt khách hàng làm trung tâm.' },
        ].map((v) => (
          <div className="col-md-4" key={v.title}>
            <div className="card border-0 shadow-sm h-100 p-3">
              <i className={`bi bi-${v.icon} fs-1 text-primary`} />
              <h5 className="fw-bold mt-2">{v.title}</h5>
              <p className="text-secondary mb-0">{v.text}</p>
            </div>
          </div>
        ))}
      </div>

      <section id="team" className="text-center">
        <h2 className="section-title text-center">Đội ngũ phát triển</h2>
        <p className="text-secondary mb-4">Nhóm sinh viên thực hiện đồ án môn Lập trình Web - PTIT TP.HCM</p>
        <div className="row g-4 justify-content-center">
          {TEAM.map((m) => (
            <div className="col-sm-6 col-lg-4" key={m.studentId}>
              <div className="card border-0 shadow-sm h-100 py-4">
                <div className="mx-auto team-avatar mb-3" style={{ background: m.color }}>{initials(m.name)}</div>
                <h5 className="fw-bold mb-0">{m.name}</h5>
                <div className="text-primary small mb-2">{m.role}</div>
                <div className="small text-secondary">MSSV: {m.studentId}</div>
                <a className="small" href={`mailto:${m.email}`}>{m.email}</a>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
