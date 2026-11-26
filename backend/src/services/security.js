// Bảo vệ các tài khoản demo có mật khẩu mặc định (admin123, staff123, 123456) - các mật khẩu này
// ghi công khai trong README nên KHÔNG được dùng khi website chạy trên mạng thật.
//
// Khi server khởi động:
//  - Nếu có biến môi trường mật khẩu mới (ADMIN_PASSWORD, STAFF_PASSWORD, DEMO_CUSTOMER_PASSWORD)
//    và tài khoản vẫn đang dùng mật khẩu mặc định -> đổi sang mật khẩu mới.
//  - Nếu chạy public mà chưa đặt mật khẩu mới -> KHOÁ tài khoản đó để kẻ xấu không đăng nhập được.
const bcrypt = require('bcryptjs');
const config = require('../config');
const { User } = require('../models');

const DEMO_ACCOUNTS = [
  { email: 'admin@itshop.vn', defaultPassword: 'admin123', env: 'ADMIN_PASSWORD' },
  { email: 'staff@itshop.vn', defaultPassword: 'staff123', env: 'STAFF_PASSWORD' },
  ...['an.nguyen@gmail.com', 'binh.tran@gmail.com', 'cuong.le@gmail.com', 'dung.pham@gmail.com', 'em.hoang@gmail.com']
    .map((email) => ({ email, defaultPassword: '123456', env: 'DEMO_CUSTOMER_PASSWORD' })),
];

async function secureDefaultAccounts() {
  for (const account of DEMO_ACCOUNTS) {
    // eslint-disable-next-line no-await-in-loop
    const user = await User.scope('withSecret').findOne({ where: { email: account.email } });
    // eslint-disable-next-line no-await-in-loop
    if (!user || !user.password || !(await bcrypt.compare(account.defaultPassword, user.password))) continue;

    const newPassword = (process.env[account.env] || '').trim();
    if (newPassword.length >= 8) {
      // eslint-disable-next-line no-await-in-loop
      await user.update({ password: await bcrypt.hash(newPassword, 10), isActive: true });
      console.log(`[Bảo mật] Đã đổi mật khẩu mặc định của ${account.email} theo biến ${account.env}`);
    } else if (config.isPublic && user.isActive) {
      // eslint-disable-next-line no-await-in-loop
      await user.update({ isActive: false });
      console.warn(`[Bảo mật] Khoá ${account.email} vì vẫn dùng mật khẩu mặc định. Đặt biến ${account.env} (≥ 8 ký tự) để mở lại.`);
    }
  }
}

module.exports = { secureDefaultAccounts };
