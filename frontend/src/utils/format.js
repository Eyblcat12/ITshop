// Các hàm định dạng hiển thị và hằng số dùng chung

export const formatVND = (n) => `${Number(n || 0).toLocaleString('vi-VN')} ₫`;

export const formatDate = (d, withTime = true) => {
  if (!d) return '';
  const opts = withTime
    ? { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }
    : { day: '2-digit', month: '2-digit', year: 'numeric' };
  return new Date(d).toLocaleString('vi-VN', opts);
};

// Trạng thái đơn hàng: nhãn tiếng Việt + màu badge bootstrap
export const ORDER_STATUS = {
  pending: { label: 'Chờ xác nhận', color: 'warning' },
  preparing: { label: 'Đang chuẩn bị', color: 'info' },
  shipping: { label: 'Đang giao', color: 'primary' },
  delivered: { label: 'Đã giao', color: 'success' },
  completed: { label: 'Hoàn thành', color: 'success' },
  cancelled: { label: 'Đã huỷ', color: 'danger' },
};

export const PAYMENT_STATUS = {
  unpaid: { label: 'Chưa thanh toán', color: 'secondary' },
  paid: { label: 'Đã thanh toán', color: 'success' },
  failed: { label: 'Thanh toán lỗi', color: 'danger' },
};

export const PAYMENT_METHOD = { COD: 'Thanh toán khi nhận hàng', VNPAY: 'VNPay' };

// Phần trăm giảm giá của sản phẩm
export const discountPercent = (p) => (p.salePrice ? Math.round(((p.price - p.salePrice) / p.price) * 100) : 0);
