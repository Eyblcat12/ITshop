// Khởi tạo kết nối Sequelize tới MySQL
const { Sequelize } = require('sequelize');
const config = require('./index');

const sequelize = new Sequelize(config.db.name, config.db.user, config.db.password, {
  host: config.db.host,
  port: config.db.port,
  dialect: 'mysql',
  logging: false,
  // Bật SSL khi dùng MySQL trên cloud. Có CA thì kiểm tra chứng chỉ, không có thì chỉ mã hoá đường truyền
  dialectOptions: config.db.ssl
    ? { ssl: config.db.sslCa ? { ca: config.db.sslCa } : { rejectUnauthorized: false } }
    : {},
  timezone: '+07:00', // giờ Việt Nam, để thống kê theo ngày cho đúng
  define: {
    underscored: false,
    timestamps: true, // tự thêm createdAt, updatedAt
  },
});

module.exports = sequelize;
