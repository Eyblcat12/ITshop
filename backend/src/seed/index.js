// Tạo dữ liệu mẫu: vai trò, tài khoản, danh mục, sản phẩm, đơn hàng, liên hệ.
// Chạy tự động lần đầu khởi động server, hoặc chạy tay: npm run seed (sẽ XOÁ dữ liệu cũ)
const bcrypt = require('bcryptjs');
const {
  sequelize, Role, User, Category, Product, Order, Contact,
} = require('../models');
const { PERMISSIONS: P } = require('../utils/permissions');
const { slugify } = require('../utils/helpers');
const { writeProductImage } = require('./images');

const CATEGORIES = [
  { name: 'Laptop', icon: 'laptop', shape: 'laptop', colors: ['#2563eb', '#7c3aed'], description: 'Laptop văn phòng, gaming, đồ hoạ' },
  { name: 'Điện thoại', icon: 'phone', shape: 'phone', colors: ['#f97316', '#db2777'], description: 'Smartphone chính hãng' },
  { name: 'Máy tính bảng', icon: 'tablet', shape: 'tablet', colors: ['#0891b2', '#2563eb'], description: 'iPad, tablet Android' },
  { name: 'Tai nghe', icon: 'headphones', shape: 'headphone', colors: ['#16a34a', '#0891b2'], description: 'Tai nghe có dây, bluetooth, chống ồn' },
  { name: 'Đồng hồ thông minh', icon: 'smartwatch', shape: 'watch', colors: ['#db2777', '#9333ea'], description: 'Smartwatch, vòng đeo tay' },
  { name: 'Màn hình', icon: 'display', shape: 'monitor', colors: ['#4f46e5', '#0ea5e9'], description: 'Màn hình máy tính văn phòng, gaming' },
  { name: 'Bàn phím', icon: 'keyboard', shape: 'keyboard', colors: ['#e11d48', '#f59e0b'], description: 'Bàn phím cơ, bàn phím không dây' },
  { name: 'Phụ kiện', icon: 'mouse', shape: 'accessory', colors: ['#475569', '#0f766e'], description: 'Chuột, sạc, cáp, balo...' },
];

// [tên, thương hiệu, danh mục, giá, giá KM (null = không giảm), tồn kho, mô tả]
const PRODUCTS = [
  ['MacBook Air M3 13 inch', 'Apple', 'Laptop', 27990000, 25490000, 15, 'Chip Apple M3 8 nhân CPU, 8GB RAM, SSD 256GB, màn hình Liquid Retina 13.6 inch, pin tới 18 giờ, thiết kế mỏng nhẹ 1.24kg.'],
  ['MacBook Pro 14 M3 Pro', 'Apple', 'Laptop', 49990000, null, 6, 'Chip M3 Pro 11 nhân CPU, 18GB RAM, SSD 512GB, màn hình Liquid Retina XDR 14.2 inch 120Hz.'],
  ['Asus ROG Strix G16', 'Asus', 'Laptop', 35990000, 32990000, 8, 'Intel Core i7-13650HX, RTX 4060 8GB, RAM 16GB DDR5, SSD 512GB, màn hình 16 inch 165Hz.'],
  ['Dell XPS 13 Plus', 'Dell', 'Laptop', 42990000, 39990000, 5, 'Intel Core Ultra 7, 16GB RAM, SSD 1TB, màn hình OLED 13.4 inch 3K, bàn phím viền liền mạch.'],
  ['Lenovo ThinkPad X1 Carbon Gen 11', 'Lenovo', 'Laptop', 38990000, null, 7, 'Intel Core i7-1355U, 16GB RAM, SSD 512GB, nặng 1.12kg, độ bền chuẩn quân đội MIL-STD-810H.'],
  ['HP Pavilion 15', 'HP', 'Laptop', 16490000, 14990000, 20, 'Intel Core i5-1335U, 8GB RAM, SSD 512GB, màn hình 15.6 inch Full HD, phù hợp học tập, văn phòng.'],
  ['Acer Nitro V 15', 'Acer', 'Laptop', 21990000, 19490000, 12, 'Intel Core i5-13420H, RTX 3050 6GB, 8GB RAM, SSD 512GB, màn hình 144Hz.'],
  ['iPhone 15 Pro Max 256GB', 'Apple', 'Điện thoại', 34990000, 29990000, 25, 'Khung titan, chip A17 Pro, camera chính 48MP zoom quang 5x, cổng USB-C, màn hình 6.7 inch ProMotion.'],
  ['iPhone 15 128GB', 'Apple', 'Điện thoại', 22990000, 19990000, 30, 'Dynamic Island, camera 48MP, chip A16 Bionic, cổng USB-C, màn hình 6.1 inch.'],
  ['Samsung Galaxy S24 Ultra', 'Samsung', 'Điện thoại', 33990000, 28990000, 18, 'Snapdragon 8 Gen 3, camera 200MP, bút S Pen, khung titan, Galaxy AI.'],
  ['Samsung Galaxy A55 5G', 'Samsung', 'Điện thoại', 9990000, 8990000, 40, 'Exynos 1480, màn hình Super AMOLED 6.6 inch 120Hz, kháng nước IP67, pin 5000mAh.'],
  ['Xiaomi 14', 'Xiaomi', 'Điện thoại', 22990000, null, 14, 'Snapdragon 8 Gen 3, camera Leica 50MP, sạc nhanh 90W, màn hình 6.36 inch.'],
  ['OPPO Reno11 F 5G', 'OPPO', 'Điện thoại', 8990000, 7990000, 35, 'Màn hình AMOLED 6.7 inch 120Hz, camera 64MP, sạc nhanh SUPERVOOC 67W.'],
  ['iPad Air M2 11 inch', 'Apple', 'Máy tính bảng', 16990000, 15490000, 10, 'Chip M2, màn hình Liquid Retina 11 inch, hỗ trợ Apple Pencil Pro và Magic Keyboard.'],
  ['iPad Gen 10 Wifi 64GB', 'Apple', 'Máy tính bảng', 9990000, 8490000, 22, 'Chip A14 Bionic, màn hình 10.9 inch, cổng USB-C, nhiều màu sắc trẻ trung.'],
  ['Samsung Galaxy Tab S9 FE', 'Samsung', 'Máy tính bảng', 9990000, null, 16, 'Màn hình 10.9 inch 90Hz, kèm bút S Pen, kháng nước IP68.'],
  ['Xiaomi Pad 6', 'Xiaomi', 'Máy tính bảng', 8490000, 7290000, 18, 'Snapdragon 870, màn hình 11 inch 2.8K 144Hz, 4 loa Dolby Atmos.'],
  ['AirPods Pro 2 USB-C', 'Apple', 'Tai nghe', 6190000, 5490000, 30, 'Chống ồn chủ động gấp đôi, âm thanh thích ứng, hộp sạc USB-C, chống nước IP54.'],
  ['Sony WH-1000XM5', 'Sony', 'Tai nghe', 8490000, 7490000, 12, 'Tai nghe chụp tai chống ồn hàng đầu, pin 30 giờ, 8 micro thu âm rõ ràng.'],
  ['JBL Tune 520BT', 'JBL', 'Tai nghe', 1290000, 990000, 45, 'Âm thanh JBL Pure Bass, pin 57 giờ, kết nối đa điểm.'],
  ['Samsung Galaxy Buds2 Pro', 'Samsung', 'Tai nghe', 4490000, 2990000, 20, 'Âm thanh Hi-Fi 24bit, chống ồn ANC, thiết kế nhỏ gọn.'],
  ['Apple Watch Series 9 GPS 41mm', 'Apple', 'Đồng hồ thông minh', 10490000, 8990000, 15, 'Chip S9, thao tác chạm 2 lần, màn hình sáng 2000 nits, theo dõi sức khoẻ toàn diện.'],
  ['Samsung Galaxy Watch6 40mm', 'Samsung', 'Đồng hồ thông minh', 6990000, 4990000, 18, 'Đo thành phần cơ thể, theo dõi giấc ngủ, màn hình Sapphire.'],
  ['Xiaomi Smart Band 8', 'Xiaomi', 'Đồng hồ thông minh', 990000, 790000, 60, 'Màn hình AMOLED 1.62 inch, pin 16 ngày, 150+ chế độ thể thao.'],
  ['Dell UltraSharp U2723QE 27 inch 4K', 'Dell', 'Màn hình', 14990000, 13490000, 8, 'Màn hình 27 inch 4K IPS Black, USB-C 90W, độ phủ màu 98% DCI-P3.'],
  ['LG UltraGear 27GP850 27 inch', 'LG', 'Màn hình', 9990000, null, 10, 'Nano IPS 2K 165Hz (OC 180Hz), 1ms, hỗ trợ G-Sync, HDR400.'],
  ['Samsung Odyssey G5 32 inch', 'Samsung', 'Màn hình', 8490000, 6990000, 9, 'Màn hình cong 1000R, 2K 165Hz, 1ms, AMD FreeSync Premium.'],
  ['Keychron K8 Pro', 'Keychron', 'Bàn phím', 2690000, 2390000, 25, 'Bàn phím cơ TKL không dây, hot-swap, hỗ trợ QMK/VIA, đèn RGB.'],
  ['Logitech MX Keys S', 'Logitech', 'Bàn phím', 2790000, null, 20, 'Bàn phím không dây phím thấp, đèn nền thông minh, kết nối 3 thiết bị.'],
  ['Akko 3068B Plus', 'Akko', 'Bàn phím', 1690000, 1490000, 30, 'Bàn phím cơ 65%, 3 chế độ kết nối, switch Akko CS, keycap PBT.'],
  ['Chuột Logitech MX Master 3S', 'Logitech', 'Phụ kiện', 2490000, 2190000, 28, 'Chuột không dây cảm biến 8000 DPI, click yên tĩnh, cuộn MagSpeed.'],
  ['Sạc Anker 65W GaN 3 cổng', 'Anker', 'Phụ kiện', 990000, 790000, 50, 'Sạc nhanh 65W công nghệ GaN, 2 cổng USB-C + 1 USB-A, nhỏ gọn.'],
  ['Pin dự phòng Xiaomi 20000mAh', 'Xiaomi', 'Phụ kiện', 590000, null, 55, 'Dung lượng 20000mAh, sạc nhanh 22.5W, 2 cổng USB-A + 1 USB-C.'],
  ['Chuột gaming Razer DeathAdder V3', 'Razer', 'Phụ kiện', 1890000, 1590000, 0, 'Chuột gaming siêu nhẹ 59g, cảm biến Focus Pro 30K, switch quang học Gen-3.'],
];

const CUSTOMERS = [
  ['Nguyễn Văn An', 'an.nguyen@gmail.com', '0901234567', '12 Nguyễn Huệ, Quận 1, TP.HCM'],
  ['Trần Thị Bình', 'binh.tran@gmail.com', '0912345678', '45 Lê Lợi, Quận 3, TP.HCM'],
  ['Lê Hoàng Cường', 'cuong.le@gmail.com', '0923456789', '78 Võ Văn Ngân, TP. Thủ Đức'],
  ['Phạm Minh Dũng', 'dung.pham@gmail.com', '0934567890', '23 Cách Mạng Tháng 8, Quận 10, TP.HCM'],
  ['Hoàng Thị Em', 'em.hoang@gmail.com', '0945678901', '56 Phan Văn Trị, Gò Vấp, TP.HCM'],
];

const GUESTS = [
  ['Võ Thanh Hải', '0956789012', '89 Lý Thường Kiệt, Tân Bình, TP.HCM'],
  ['Đặng Thu Hà', '0967890123', '102 Nguyễn Trãi, Quận 5, TP.HCM'],
  ['Bùi Quốc Khánh', '0978901234', '15 Điện Biên Phủ, Bình Thạnh, TP.HCM'],
  ['Ngô Thị Lan', '0389012345', '67 Hai Bà Trưng, Hà Nội'],
];

// Random có seed cố định để mỗi lần chạy ra dữ liệu giống nhau
let s = 20241126;
const rand = () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; };
const pick = (arr) => arr[Math.floor(rand() * arr.length)];

async function seed({ reset = false } = {}) {
  if (reset) await sequelize.sync({ force: true }); // xoá và tạo lại bảng

  // 1. Vai trò
  const [adminRole, staffRole, , customerRole] = await Role.bulkCreate([
    { name: 'admin', description: 'Quản trị viên - toàn quyền', permissions: Object.values(P) },
    { name: 'staff', description: 'Nhân viên bán hàng', permissions: [P.DASHBOARD, P.PRODUCTS, P.CATEGORIES, P.ORDERS, P.CONTACTS] },
    { name: 'warehouse', description: 'Nhân viên kho - chỉ quản lý sản phẩm', permissions: [P.PRODUCTS, P.CATEGORIES] },
    { name: 'customer', description: 'Khách hàng', permissions: [] },
  ]);

  // 2. Tài khoản (mật khẩu demo, xem README)
  const hash = (p) => bcrypt.hashSync(p, 10);
  await User.bulkCreate([
    { fullName: 'Quản trị viên', email: 'admin@itshop.vn', password: hash('admin123'), phone: '0900000001', roleId: adminRole.id },
    { fullName: 'Nhân viên bán hàng', email: 'staff@itshop.vn', password: hash('staff123'), phone: '0900000002', roleId: staffRole.id },
  ]);
  const customers = await User.bulkCreate(CUSTOMERS.map(([fullName, email, phone, address], i) => ({
    fullName, email, phone, address, password: hash('123456'), roleId: customerRole.id,
    premiumUntil: i === 0 ? new Date(Date.now() + 20 * 86400000) : null, // khách đầu tiên là Premium
  })));

  // 3. Danh mục
  const categories = await Category.bulkCreate(CATEGORIES.map((c) => ({
    name: c.name, slug: slugify(c.name), icon: c.icon, description: c.description,
  })));
  const catByName = Object.fromEntries(categories.map((c) => [c.name, c]));

  // 4. Sản phẩm + ảnh minh hoạ
  const products = await Product.bulkCreate(PRODUCTS.map(([name, brand, catName, price, salePrice, stock, description], i) => {
    const cat = CATEGORIES.find((c) => c.name === catName);
    const slug = slugify(name);
    return {
      name, slug, brand, price, salePrice, stock, description,
      categoryId: catByName[catName].id,
      image: writeProductImage(slug, { name, brand, shape: cat.shape, colors: cat.colors }),
      createdAt: new Date(Date.now() - (PRODUCTS.length - i) * 86400000),
    };
  }));

  // 5. Đơn hàng mẫu trải đều 12 tháng gần đây (để trang thống kê có dữ liệu)
  const now = Date.now();
  const sold = {};
  for (let i = 0; i < 160; i++) {
    // Đơn càng gần hiện tại càng nhiều
    const daysAgo = Math.floor(rand() ** 1.6 * 360);
    const createdAt = new Date(now - daysAgo * 86400000 - Math.floor(rand() * 86400000));
    const member = rand() < 0.55 ? pick(customers) : null;
    const guest = pick(GUESTS);

    const items = [];
    const n = 1 + Math.floor(rand() * 3);
    for (let k = 0; k < n; k++) {
      const p = pick(products);
      if (!items.find((it) => it.productId === p.id)) {
        const quantity = 1 + Math.floor(rand() * 2);
        items.push({ productId: p.id, productName: p.name, productImage: p.image, price: p.salePrice || p.price, quantity });
      }
    }
    const subtotal = items.reduce((sum, it) => sum + it.price * it.quantity, 0);

    // Đơn cũ thì phần lớn đã hoàn thành, đơn mới thì đang xử lý
    let status;
    if (daysAgo > 7) status = rand() < 0.88 ? 'completed' : 'cancelled';
    else status = pick(['pending', 'preparing', 'shipping', 'delivered', 'completed', 'cancelled']);
    const paymentMethod = rand() < 0.3 ? 'VNPAY' : 'COD';
    let paymentStatus = 'unpaid';
    if (paymentMethod === 'VNPAY' && status !== 'cancelled') paymentStatus = 'paid';
    if (status === 'completed') paymentStatus = 'paid';

    if (status !== 'cancelled') items.forEach((it) => { sold[it.productId] = (sold[it.productId] || 0) + it.quantity; });

    const p2 = (x) => String(x).padStart(2, '0');
    // eslint-disable-next-line no-await-in-loop
    await Order.create({
      code: `DH${String(createdAt.getFullYear()).slice(-2)}${p2(createdAt.getMonth() + 1)}${p2(createdAt.getDate())}${String(1000 + i)}`,
      userId: member ? member.id : null,
      customerName: member ? member.fullName : guest[0],
      phone: member ? member.phone : guest[1],
      email: member ? member.email : null,
      address: member ? member.address : guest[2],
      subtotal, discount: 0, total: subtotal,
      status, paymentMethod, paymentStatus,
      createdAt, updatedAt: createdAt,
      items,
    }, { include: ['items'], silent: true });
  }
  // Cập nhật số lượng đã bán
  for (const [id, qty] of Object.entries(sold)) {
    // eslint-disable-next-line no-await-in-loop
    await Product.update({ sold: qty }, { where: { id } });
  }

  // 6. Liên hệ mẫu
  await Contact.bulkCreate([
    { name: 'Nguyễn Văn An', email: 'an.nguyen@gmail.com', phone: '0901234567', subject: 'Hỏi về bảo hành', message: 'MacBook mua ở shop được bảo hành bao lâu ạ?' },
    { name: 'Lê Thị Mai', email: 'mai.le@gmail.com', subject: 'Trả góp', message: 'Shop có hỗ trợ trả góp 0% cho iPhone 15 không?', isRead: true },
  ]);

  console.log('Đã tạo dữ liệu mẫu: admin@itshop.vn / admin123, staff@itshop.vn / staff123, khách an.nguyen@gmail.com / 123456');
}

// Chạy trực tiếp: node src/seed  -> reset toàn bộ dữ liệu
if (require.main === module) {
  seed({ reset: true })
    .then(() => process.exit(0))
    .catch((err) => { console.error(err); process.exit(1); });
}

module.exports = { seed };
