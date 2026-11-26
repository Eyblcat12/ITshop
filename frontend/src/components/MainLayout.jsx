// Khung chung của trang khách hàng: Header + nội dung + Footer
import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Header from './Header';
import Footer from './Footer';

export default function MainLayout() {
  const { pathname } = useLocation();
  // Chuyển trang thì cuộn lên đầu
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);

  return (
    <div className="d-flex flex-column min-vh-100">
      <Header />
      <main className="flex-grow-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
