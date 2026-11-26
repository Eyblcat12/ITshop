// Thanh điều hướng trên cùng: logo, menu, ô tìm kiếm, giỏ hàng, tài khoản
import { useEffect, useState } from 'react';
import {
  Link, NavLink, useNavigate, useSearchParams,
} from 'react-router-dom';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function Header() {
  const { user, logout } = useAuth();
  const { totalQuantity } = useCart();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [keyword, setKeyword] = useState(searchParams.get('q') || '');
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    api.get('/categories').then((res) => setCategories(res.data)).catch(() => {});
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    navigate(`/products?q=${encodeURIComponent(keyword.trim())}`);
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header className="sticky-top shadow-sm">
      <nav className="navbar navbar-expand-lg navbar-dark bg-primary">
        <div className="container">
          <Link className="navbar-brand fw-bold d-flex align-items-center" to="/">
            <i className="bi bi-laptop fs-4 me-2" />
            ITshop
          </Link>
          <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#mainNav">
            <span className="navbar-toggler-icon" />
          </button>

          <div className="collapse navbar-collapse" id="mainNav">
            <ul className="navbar-nav me-auto">
              <li className="nav-item"><NavLink className="nav-link" to="/" end>Trang chủ</NavLink></li>
              <li className="nav-item dropdown">
                <a className="nav-link dropdown-toggle" href="#" role="button" data-bs-toggle="dropdown">Sản phẩm</a>
                <ul className="dropdown-menu">
                  <li><Link className="dropdown-item" to="/products">Tất cả sản phẩm</Link></li>
                  <li><hr className="dropdown-divider" /></li>
                  {categories.map((c) => (
                    <li key={c.id}>
                      <Link className="dropdown-item" to={`/products?category=${c.slug}`}>
                        <i className={`bi bi-${c.icon} me-2`} />
                        {c.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </li>
              <li className="nav-item"><NavLink className="nav-link" to="/about">Giới thiệu</NavLink></li>
              <li className="nav-item"><NavLink className="nav-link" to="/contact">Liên hệ</NavLink></li>
              <li className="nav-item"><NavLink className="nav-link" to="/premium"><i className="bi bi-gem me-1" />Premium</NavLink></li>
            </ul>

            <form className="d-flex me-lg-3 my-2 my-lg-0" onSubmit={handleSearch}>
              <div className="input-group">
                <input className="form-control" type="search" placeholder="Tìm sản phẩm..." value={keyword} onChange={(e) => setKeyword(e.target.value)} />
                <button className="btn btn-light" type="submit"><i className="bi bi-search" /></button>
              </div>
            </form>

            <ul className="navbar-nav align-items-lg-center">
              <li className="nav-item">
                <NavLink className="nav-link position-relative me-2" to="/cart">
                  <i className="bi bi-cart3 fs-5" />
                  {totalQuantity > 0 && (
                    <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger">{totalQuantity}</span>
                  )}
                </NavLink>
              </li>
              {user ? (
                <li className="nav-item dropdown">
                  <a className="nav-link dropdown-toggle d-flex align-items-center" href="#" role="button" data-bs-toggle="dropdown">
                    {user.avatar
                      ? <img src={user.avatar} alt="" className="rounded-circle me-1" width="26" height="26" referrerPolicy="no-referrer" />
                      : <i className="bi bi-person-circle fs-5 me-1" />}
                    <span className="text-truncate" style={{ maxWidth: 140 }}>{user.fullName}</span>
                    {user.isPremium && <i className="bi bi-gem text-warning ms-1" title="Premium" />}
                  </a>
                  <ul className="dropdown-menu dropdown-menu-end">
                    <li><Link className="dropdown-item" to="/profile"><i className="bi bi-person me-2" />Tài khoản của tôi</Link></li>
                    <li><Link className="dropdown-item" to="/my-orders"><i className="bi bi-bag me-2" />Đơn hàng của tôi</Link></li>
                    {user.isStaff && <li><Link className="dropdown-item" to="/admin"><i className="bi bi-speedometer2 me-2" />Trang quản trị</Link></li>}
                    <li><hr className="dropdown-divider" /></li>
                    <li><button type="button" className="dropdown-item text-danger" onClick={handleLogout}><i className="bi bi-box-arrow-right me-2" />Đăng xuất</button></li>
                  </ul>
                </li>
              ) : (
                <>
                  <li className="nav-item"><NavLink className="nav-link" to="/login">Đăng nhập</NavLink></li>
                  <li className="nav-item"><Link className="btn btn-light btn-sm ms-lg-2" to="/register">Đăng ký</Link></li>
                </>
              )}
            </ul>
          </div>
        </div>
      </nav>
    </header>
  );
}
