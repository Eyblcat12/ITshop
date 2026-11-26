// Trang chủ: banner, giới thiệu dịch vụ, danh mục, sản phẩm khuyến mãi / bán chạy / mới
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/client';
import ProductCard from '../components/ProductCard';
import Loading from '../components/Loading';

// Các dịch vụ ITshop cung cấp
const SERVICES = [
  { icon: 'truck', color: 'primary', title: 'Giao hàng nhanh 2h', text: 'Miễn phí giao hàng nội thành TP.HCM cho đơn từ 500.000đ.' },
  { icon: 'shield-check', color: 'success', title: 'Bảo hành chính hãng', text: 'Sản phẩm chính hãng 100%, bảo hành 12-24 tháng tại hãng.' },
  { icon: 'arrow-repeat', color: 'warning', title: 'Đổi trả 30 ngày', text: 'Lỗi do nhà sản xuất được đổi mới trong 30 ngày đầu.' },
  { icon: 'credit-card', color: 'danger', title: 'Thanh toán linh hoạt', text: 'Thanh toán khi nhận hàng (COD) hoặc online qua VNPay.' },
  { icon: 'tools', color: 'info', title: 'Sửa chữa & vệ sinh', text: 'Vệ sinh laptop, cài đặt phần mềm miễn phí trọn đời máy.' },
  { icon: 'gem', color: 'secondary', title: 'Thành viên Premium', text: 'Giảm thêm cho mọi đơn hàng khi nâng cấp tài khoản Premium.' },
];

function ProductSection({ title, link, products }) {
  if (!products) return <Loading />;
  return (
    <section className="mb-5">
      <div className="d-flex justify-content-between align-items-end">
        <h3 className="section-title">{title}</h3>
        <Link to={link} className="mb-4">Xem tất cả <i className="bi bi-arrow-right" /></Link>
      </div>
      <div className="row row-cols-2 row-cols-md-3 row-cols-lg-4 g-3">
        {products.map((p) => <div className="col" key={p.id}><ProductCard product={p} /></div>)}
      </div>
    </section>
  );
}

export default function Home() {
  const [categories, setCategories] = useState([]);
  const [onSale, setOnSale] = useState(null);
  const [bestSellers, setBestSellers] = useState(null);
  const [newest, setNewest] = useState(null);

  useEffect(() => {
    // Gọi song song các API
    api.get('/categories').then((r) => setCategories(r.data));
    api.get('/products', { params: { onSale: true, sort: 'discount', order: 'desc', limit: 8 } }).then((r) => setOnSale(r.data.items));
    api.get('/products', { params: { sort: 'sold', order: 'desc', limit: 8 } }).then((r) => setBestSellers(r.data.items));
    api.get('/products', { params: { sort: 'createdAt', order: 'desc', limit: 4 } }).then((r) => setNewest(r.data.items));
  }, []);

  return (
    <div className="container py-4">
      {/* Banner */}
      <section className="hero p-4 p-md-5 mb-5">
        <div className="row align-items-center">
          <div className="col-md-7">
            <span className="badge bg-warning text-dark mb-3">Khuyến mãi cuối năm - Giảm đến 30%</span>
            <h1 className="display-5 fw-bold">Công nghệ chính hãng,<br />giá tốt mỗi ngày</h1>
            <p className="lead opacity-75">Laptop, điện thoại, máy tính bảng, phụ kiện từ Apple, Samsung, Asus, Dell... Giao nhanh, bảo hành chính hãng.</p>
            <div className="d-flex gap-2 flex-wrap">
              <Link to="/products" className="btn btn-light btn-lg"><i className="bi bi-bag me-2" />Mua sắm ngay</Link>
              <Link to="/premium" className="btn btn-outline-light btn-lg"><i className="bi bi-gem me-2" />Tìm hiểu Premium</Link>
            </div>
          </div>
          <div className="col-md-5 text-center d-none d-md-block">
            <i className="bi bi-laptop hero-img" style={{ fontSize: '12rem' }} />
          </div>
        </div>
      </section>

      {/* Giới thiệu dịch vụ */}
      <section className="mb-5">
        <h3 className="section-title">Dịch vụ của ITshop</h3>
        <div className="row g-3">
          {SERVICES.map((s) => (
            <div className="col-md-6 col-lg-4" key={s.title}>
              <div className="card service-card border-0 shadow-sm h-100">
                <div className="card-body d-flex">
                  <div className={`service-icon bg-${s.color}-subtle text-${s.color} me-3 flex-shrink-0`}><i className={`bi bi-${s.icon}`} /></div>
                  <div>
                    <h6 className="fw-bold mb-1">{s.title}</h6>
                    <p className="text-secondary small mb-0">{s.text}</p>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Danh mục */}
      <section className="mb-5">
        <h3 className="section-title">Danh mục sản phẩm</h3>
        <div className="row row-cols-2 row-cols-sm-4 g-3">
          {categories.map((c) => (
            <div className="col" key={c.id}>
              <Link to={`/products?category=${c.slug}`} className="category-tile">
                <i className={`bi bi-${c.icon}`} />
                <div className="small fw-semibold mt-2">{c.name}</div>
                <div className="small text-secondary">{c.productCount} sản phẩm</div>
              </Link>
            </div>
          ))}
        </div>
      </section>

      <ProductSection title="Đang khuyến mãi" link="/products?onSale=true&sort=discount&order=desc" products={onSale} />
      <ProductSection title="Bán chạy nhất" link="/products?sort=sold&order=desc" products={bestSellers} />
      <ProductSection title="Hàng mới về" link="/products?sort=createdAt&order=desc" products={newest} />
    </div>
  );
}
