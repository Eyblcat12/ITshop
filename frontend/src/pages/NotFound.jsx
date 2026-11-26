import { Link } from 'react-router-dom';

export default function NotFound() {
  return (
    <div className="container py-5 text-center">
      <div className="display-1 fw-bold text-primary">404</div>
      <h4>Không tìm thấy trang</h4>
      <Link to="/" className="btn btn-primary mt-3">Về trang chủ</Link>
    </div>
  );
}
