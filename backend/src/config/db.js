// Khởi tạo kết nối Sequelize tới MySQL
const { Sequelize } = require('sequelize');
const config = require('./index');

const sequelize = new Sequelize(config.db.name, config.db.user, config.db.password, {
  host: config.db.host,
  port: config.db.port,
  dialect: 'mysql',
  logging: false,
  timezone: '+07:00', // giờ Việt Nam, để thống kê theo ngày cho đúng
  define: {
    underscored: false,
    timestamps: true, // tự thêm createdAt, updatedAt
  },
});

module.exports = sequelize;
