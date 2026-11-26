// Trang Chính sách bảo mật & Điều khoản sử dụng (Google OAuth yêu cầu có 2 trang này)
const CONTENT = {
  privacy: {
    title: 'Chính sách bảo mật',
    sections: [
      ['Thông tin chúng tôi thu thập', 'Họ tên, email, số điện thoại, địa chỉ giao hàng khi bạn đăng ký, đặt hàng hoặc gửi liên hệ. Khi đăng nhập bằng Google, chúng tôi chỉ nhận tên, email và ảnh đại diện từ tài khoản Google của bạn.'],
      ['Mục đích sử dụng', 'Xử lý và giao đơn hàng, gửi email xác nhận, hỗ trợ khách hàng và quản lý tài khoản thành viên. Chúng tôi không bán hay chia sẻ thông tin của bạn cho bên thứ ba.'],
      ['Thanh toán', 'Thanh toán online được xử lý qua cổng VNPay. ITshop không lưu thông tin thẻ của bạn.'],
      ['Bảo mật', 'Mật khẩu được mã hoá (bcrypt) trước khi lưu. Kết nối giữa trình duyệt và máy chủ sử dụng HTTPS.'],
      ['Quyền của bạn', 'Bạn có thể xem, cập nhật thông tin cá nhân trong trang Tài khoản, hoặc liên hệ support@itshop.vn để yêu cầu xoá tài khoản.'],
    ],
  },
  terms: {
    title: 'Điều khoản sử dụng',
    sections: [
      ['Giới thiệu', 'ITshop là website bán hàng điện tử được xây dựng trong khuôn khổ đồ án môn Lập trình Web - PTIT TP.HCM.'],
      ['Tài khoản', 'Bạn chịu trách nhiệm bảo mật mật khẩu của mình. Tài khoản vi phạm có thể bị khoá.'],
      ['Đặt hàng', 'Giá và tồn kho được xác nhận tại thời điểm đặt hàng. Đơn hàng có thể huỷ khi chưa được giao.'],
      ['Gói Premium', 'Gói Premium có thời hạn theo số ngày đã mua và được giảm giá theo tỉ lệ công bố tại trang Premium.'],
      ['Liên hệ', 'Mọi thắc mắc vui lòng gửi về support@itshop.vn hoặc trang Liên hệ.'],
    ],
  },
};

export default function Policy({ type }) {
  const page = CONTENT[type];
  return (
    <div className="container py-5" style={{ maxWidth: 820 }}>
      <h1 className="fw-bold mb-4">{page.title}</h1>
      <div className="card border-0 shadow-sm">
        <div className="card-body p-4">
          {page.sections.map(([heading, text]) => (
            <section key={heading} className="mb-3">
              <h5 className="fw-semibold">{heading}</h5>
              <p className="text-secondary mb-0">{text}</p>
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}
