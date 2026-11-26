// Dịch vụ gửi email bằng Nodemailer.
// Nếu chưa cấu hình MAIL_USER/MAIL_PASS thì chỉ in nội dung email ra console (để dev/test).
const nodemailer = require('nodemailer');
const config = require('../config');
const { formatVND } = require('../utils/helpers');

const enabled = Boolean(config.mail.host && config.mail.user && config.mail.pass);

const transporter = enabled
  ? nodemailer.createTransport({
    host: config.mail.host,
    port: config.mail.port,
    secure: config.mail.port === 465,
    auth: { user: config.mail.user, pass: config.mail.pass },
  })
  : null;

// Khung HTML chung cho mọi email
const layout = (title, body) => `
  <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;border:1px solid #eee;border-radius:8px;overflow:hidden">
    <div style="background:#0d6efd;color:#fff;padding:16px 24px;font-size:20px;font-weight:bold">ITshop</div>
    <div style="padding:24px">
      <h2 style="margin-top:0">${title}</h2>
      ${body}
    </div>
    <div style="background:#f8f9fa;padding:12px 24px;color:#888;font-size:12px">
      Email tự động từ ITshop - Website bán hàng điện tử. Vui lòng không trả lời email này.
    </div>
  </div>`;

async function sendMail(to, subject, html) {
  if (!enabled) {
    console.log(`\n[MAIL - chế độ dev] Tới: ${to}\nTiêu đề: ${subject}\n${html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ')}\n`);
    return;
  }
  try {
    await transporter.sendMail({ from: config.mail.from, to, subject, html });
  } catch (err) {
    // Gửi mail lỗi không được làm hỏng chức năng chính (đặt hàng, đăng ký...)
    console.error('Gửi mail thất bại:', err.message);
  }
}

const sendWelcomeMail = (user) => sendMail(
  user.email,
  'Chào mừng bạn đến với ITshop',
  layout(`Xin chào ${user.fullName}!`, `
    <p>Cảm ơn bạn đã đăng ký tài khoản tại <b>ITshop</b>.</p>
    <p>Bạn có thể đăng nhập để theo dõi đơn hàng, lưu thông tin giao hàng và nâng cấp
    <b>Premium</b> để nhận ưu đãi giảm giá.</p>
    <p><a href="${config.clientUrl}/products" style="background:#0d6efd;color:#fff;padding:10px 16px;border-radius:6px;text-decoration:none">Mua sắm ngay</a></p>`),
);

const sendResetPasswordMail = (user, token) => {
  const link = `${config.clientUrl}/reset-password?token=${token}`;
  return sendMail(
    user.email,
    'Đặt lại mật khẩu ITshop',
    layout('Yêu cầu đặt lại mật khẩu', `
      <p>Chúng tôi nhận được yêu cầu đặt lại mật khẩu cho tài khoản <b>${user.email}</b>.</p>
      <p>Bấm vào nút bên dưới để đặt mật khẩu mới (link có hiệu lực trong 30 phút):</p>
      <p><a href="${link}" style="background:#0d6efd;color:#fff;padding:10px 16px;border-radius:6px;text-decoration:none">Đặt lại mật khẩu</a></p>
      <p>Nếu bạn không yêu cầu, hãy bỏ qua email này.</p>`),
  );
};

const sendOrderMail = (order, items) => {
  if (!order.email) return Promise.resolve();
  const rows = items.map((i) => `
    <tr>
      <td style="padding:6px;border-bottom:1px solid #eee">${i.productName}</td>
      <td style="padding:6px;border-bottom:1px solid #eee;text-align:center">${i.quantity}</td>
      <td style="padding:6px;border-bottom:1px solid #eee;text-align:right">${formatVND(i.price * i.quantity)}</td>
    </tr>`).join('');
  return sendMail(
    order.email,
    `Xác nhận đơn hàng ${order.code}`,
    layout(`Đặt hàng thành công - ${order.code}`, `
      <p>Xin chào ${order.customerName}, cảm ơn bạn đã đặt hàng tại ITshop.</p>
      <table style="width:100%;border-collapse:collapse">
        <tr style="background:#f1f3f5"><th style="padding:6px;text-align:left">Sản phẩm</th><th>SL</th><th style="text-align:right">Thành tiền</th></tr>
        ${rows}
      </table>
      <p style="text-align:right">Tạm tính: ${formatVND(order.subtotal)}<br/>
      Giảm giá: -${formatVND(order.discount)}<br/>
      <b>Tổng cộng: ${formatVND(order.total)}</b></p>
      <p>Giao tới: ${order.address} - SĐT: ${order.phone}</p>
      <p>Thanh toán: ${order.paymentMethod === 'VNPAY' ? 'VNPay' : 'Thanh toán khi nhận hàng (COD)'}</p>`),
  );
};

const sendPremiumMail = (user) => sendMail(
  user.email,
  'Nâng cấp Premium thành công',
  layout('Bạn đã là thành viên Premium!', `
    <p>Xin chào ${user.fullName}, tài khoản của bạn đã được nâng cấp Premium đến ngày
    <b>${new Date(user.premiumUntil).toLocaleDateString('vi-VN')}</b>.</p>
    <p>Bạn được giảm <b>${config.premium.discountPercent}%</b> cho mọi đơn hàng trong thời gian này.</p>`),
);

const sendContactReceivedMail = (contact) => sendMail(
  contact.email,
  'ITshop đã nhận được liên hệ của bạn',
  layout(`Xin chào ${contact.name}`, `
    <p>Chúng tôi đã nhận được tin nhắn của bạn và sẽ phản hồi sớm nhất.</p>
    <blockquote style="border-left:4px solid #0d6efd;padding-left:12px;color:#555">${contact.message}</blockquote>`),
);

module.exports = {
  sendMail, sendWelcomeMail, sendResetPasswordMail, sendOrderMail, sendPremiumMail, sendContactReceivedMail,
  mailEnabled: enabled,
};
