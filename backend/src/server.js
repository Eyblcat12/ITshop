// Điểm khởi động server: kết nối DB, tạo bảng, chạy seed lần đầu, lắng nghe cổng
const app = require('./app');
const config = require('./config');
const { sequelize, Role } = require('./models');
const { seed } = require('./seed');
const { secureDefaultAccounts } = require('./services/security');

async function connectWithRetry(retries = 15) {
  for (let i = 1; i <= retries; i++) {
    try {
      // eslint-disable-next-line no-await-in-loop
      await sequelize.authenticate();
      return;
    } catch (err) {
      console.log(`Chưa kết nối được MySQL (lần ${i}/${retries}): ${err.message}`);
      // eslint-disable-next-line no-await-in-loop
      await new Promise((r) => setTimeout(r, 3000)); // khi chạy docker, MySQL cần vài giây để khởi động
    }
  }
  throw new Error('Không thể kết nối MySQL');
}

async function start() {
  await connectWithRetry();
  await sequelize.sync(); // tạo bảng nếu chưa có
  if ((await Role.count()) === 0) {
    console.log('Database trống -> tạo dữ liệu mẫu...');
    await seed();
  }
  await secureDefaultAccounts(); // không để mật khẩu demo công khai trên website thật
  app.listen(config.port, () => console.log(`ITshop API chạy tại http://localhost:${config.port}`));
}

start().catch((err) => {
  console.error(err);
  process.exit(1);
});
