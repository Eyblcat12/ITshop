import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="bg-dark text-light pt-5 pb-3 mt-5">
      <div className="container">
        <div className="row g-4">
          <div className="col-md-4">
            <h5 className="fw-bold"><i className="bi bi-laptop me-2" />ITshop</h5>
            <p className="text-secondary small">
              Website bán hàng điện tử: laptop, điện thoại, máy tính bảng và phụ kiện chính hãng.
              Đồ án môn Lập trình Web - Học viện Công nghệ Bưu chính Viễn thông cơ sở TP.HCM.
            </p>
          </div>
          <div className="col-6 col-md-2">
            <h6 className="fw-semibold">Mua sắm</h6>
            <ul className="list-unstyled small">
              <li><Link className="link-secondary" to="/products">Sản phẩm</Link></li>
              <li><Link className="link-secondary" to="/products?onSale=true">Khuyến mãi</Link></li>
              <li><Link className="link-secondary" to="/track-order">Tra cứu đơn hàng</Link></li>
              <li><Link className="link-secondary" to="/premium">Gói Premium</Link></li>
            </ul>
          </div>
          <div className="col-6 col-md-2">
            <h6 className="fw-semibold">Về chúng tôi</h6>
            <ul className="list-unstyled small">
              <li><Link className="link-secondary" to="/about">Giới thiệu</Link></li>
              <li><Link className="link-secondary" to="/about#team">Đội ngũ</Link></li>
              <li><Link className="link-secondary" to="/contact">Liên hệ</Link></li>
              <li><Link className="link-secondary" to="/privacy">Chính sách bảo mật</Link></li>
              <li><Link className="link-secondary" to="/terms">Điều khoản sử dụng</Link></li>
            </ul>
          </div>
          <div className="col-md-4">
            <h6 className="fw-semibold">Liên hệ</h6>
            <ul className="list-unstyled small text-secondary">
              <li><i className="bi bi-geo-alt me-2" />97 Man Thiện, TP. Thủ Đức, TP.HCM</li>
              <li><i className="bi bi-telephone me-2" />1900 1234</li>
              <li><i className="bi bi-envelope me-2" />support@itshop.vn</li>
            </ul>
          </div>
        </div>
        <hr className="border-secondary" />
        <p className="text-center text-secondary small mb-0">© {new Date().getFullYear()} ITshop. All rights reserved.</p>
      </div>
    </footer>
  );
}
