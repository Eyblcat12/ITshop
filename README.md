# ITshop – Website bán hàng điện tử

Đồ án môn **Lập trình Web** – Học viện Công nghệ Bưu chính Viễn thông cơ sở TP.HCM
Đề tài số 3: **Xây dựng website bán hàng** (thiết bị điện tử).

**Demo online:** https://itshop-ptit.vercel.app · Trang quản trị: https://itshop-ptit.vercel.app/admin
(API: https://itshop-api.onrender.com/api – gói free, lần truy cập đầu có thể mất ~1 phút để khởi động)

| Thành viên | MSSV |
|---|---|
| Trần Tấn Nhật | N23DCAT053 |
| Ngô Đức Tú | N23DCAT073 |
| Hồ Ngọc Đức | N23DCAT012 |

## Công nghệ

| Phần | Công nghệ |
|---|---|
| Frontend | ReactJS 18 (Vite), React Router, Bootstrap 5, Axios, Recharts |
| Backend | NodeJS, ExpressJS, Sequelize ORM, JWT, bcrypt, Multer, Nodemailer |
| Database | MySQL 8 |
| Tích hợp | Google OAuth 2.0, VNPay sandbox, Gmail SMTP |
| Triển khai | Docker / Docker Compose, Nginx, hosting (Render/Railway + Vercel) |

## Cấu trúc thư mục

```
ITshop/
├── backend/                 # API ExpressJS
│   ├── src/
│   │   ├── config/          # đọc .env, kết nối MySQL
│   │   ├── models/          # định nghĩa bảng + quan hệ (Sequelize)
│   │   ├── controllers/     # xử lý nghiệp vụ từng chức năng
│   │   ├── routes/          # khai báo endpoint
│   │   ├── middlewares/     # xác thực JWT, phân quyền, upload ảnh
│   │   ├── services/        # gửi mail, VNPay
│   │   ├── utils/           # phân trang, slug, danh sách quyền
│   │   ├── seed/            # dữ liệu mẫu
│   │   ├── app.js           # cấu hình express
│   │   └── server.js        # khởi động server
│   └── Dockerfile
├── frontend/                # ReactJS
│   ├── src/
│   │   ├── api/             # axios client
│   │   ├── context/         # AuthContext (đăng nhập), CartContext (giỏ hàng)
│   │   ├── hooks/           # useQueryParams: lưu lọc/sắp xếp/trang lên URL
│   │   ├── components/      # Header, Footer, ProductCard, Pagination, admin/...
│   │   └── pages/           # trang khách hàng + pages/admin
│   ├── nginx.conf
│   └── Dockerfile
├── docs/DATABASE.md         # sơ đồ CSDL (ERD) cho báo cáo
└── docker-compose.yml
```

## Chạy nhanh bằng Docker (khuyến nghị)

Yêu cầu: Docker Desktop.

```bash
docker compose up -d --build
```

- Website: http://localhost:8080
- Trang quản trị: http://localhost:8080/admin
- API: http://localhost:8080/api
- MySQL: `localhost:3307`, user `root`, mật khẩu `123456`

Lần chạy đầu tiên backend tự tạo bảng và **dữ liệu mẫu** (8 danh mục, 34 sản phẩm, 160 đơn hàng trong 12 tháng để có số liệu thống kê).

Dừng: `docker compose down` · Xoá cả dữ liệu: `docker compose down -v`

## Chạy ở chế độ phát triển (dev)

```bash
# 1. Chạy MySQL (hoặc dùng MySQL cài sẵn trên máy)
docker compose up -d mysql

# 2. Backend
cd backend
cp .env.example .env        # sửa DB_PORT=3307 nếu dùng MySQL trong docker
npm install
npm run dev                 # http://localhost:5000

# 3. Frontend (terminal khác)
cd frontend
npm install
npm run dev                 # http://localhost:5173
```

Reset lại dữ liệu mẫu: `cd backend && npm run seed` (**xoá toàn bộ dữ liệu cũ**).

## Tài khoản demo

| Vai trò | Email | Mật khẩu |
|---|---|---|
| Admin (toàn quyền) | admin@itshop.vn | admin123 |
| Nhân viên (staff: thống kê, sản phẩm, danh mục, đơn hàng, liên hệ) | staff@itshop.vn | staff123 |
| Khách hàng Premium | an.nguyen@gmail.com | 123456 |
| Khách hàng thường | binh.tran@gmail.com | 123456 |

> Các mật khẩu trên chỉ dùng khi chạy local. Trên hosting, tài khoản demo tự bị khoá cho tới khi đặt
> mật khẩu mới qua biến môi trường `ADMIN_PASSWORD`, `STAFF_PASSWORD`, `DEMO_CUSTOMER_PASSWORD` – xem [docs/DEPLOY.md](docs/DEPLOY.md#bảo-mật-khi-chạy-public).

## Chức năng

### Khách hàng
- [x] Trang chủ giới thiệu dịch vụ, danh mục, sản phẩm khuyến mãi / bán chạy / mới
- [x] Trang giới thiệu cửa hàng & **đội ngũ** (`/about`), trang **liên hệ** (lưu DB + gửi mail xác nhận)
- [x] Tìm kiếm sản phẩm theo tên, khoảng giá, danh mục, thương hiệu, đang khuyến mãi
- [x] Danh sách sản phẩm: ảnh, tên, giá, giá khuyến mãi; **phân trang, sắp xếp, lọc**
- [x] Chi tiết sản phẩm: tên, giá, giá KM, ảnh, mô tả, sản phẩm liên quan
- [x] Giỏ hàng (giá, số lượng, tổng tiền), lưu ở localStorage
- [x] **Đặt hàng nhanh không cần tài khoản** (tên, SĐT, địa chỉ) + tra cứu đơn bằng mã đơn + SĐT
- [x] Đăng ký / đăng nhập / **đăng nhập Google (OAuth)** / quên mật khẩu qua email
- [x] Profile: cập nhật thông tin, đổi mật khẩu
- [x] Lịch sử mua hàng (phân trang, tìm kiếm, lọc, sắp xếp), xem trạng thái, **huỷ đơn chưa giao**
- [x] Đã đăng nhập thì đơn hàng tự gắn với tài khoản
- [x] **Premium**: thanh toán VNPay để được giảm giá mọi đơn hàng
- [x] Thanh toán đơn hàng qua VNPay hoặc COD

### Quản trị (`/admin`)
- [x] Đăng nhập riêng cho quản trị (tài khoản khách bị từ chối)
- [x] Thống kê doanh thu **theo ngày / tuần / tháng** (biểu đồ, chọn khoảng ngày), top sản phẩm, đơn theo trạng thái
- [x] Quản lý sản phẩm: thêm / sửa / xoá, upload ảnh, lọc, tìm kiếm
- [x] Quản lý danh mục
- [x] Quản lý khách hàng: xem chi tiết, cập nhật thông tin, **khoá / mở khoá (active)**
- [x] Quản lý đơn hàng: chi tiết (sản phẩm, SL, người nhận, tổng tiền, tài khoản khách nếu có), cập nhật trạng thái
      (Chờ xác nhận → Đang chuẩn bị → Đang giao → Đã giao → Hoàn thành, hoặc Huỷ – huỷ sẽ hoàn lại tồn kho)
- [x] Quản lý tài khoản quản trị: thêm, sửa, xoá, đổi mật khẩu
- [x] **Quản lý vai trò (role) & phân quyền**: tạo role mới, tick chọn quyền; menu admin chỉ hiện chức năng được phép
- [x] Quản lý liên hệ
- [x] Mọi danh sách đều có **phân trang, tìm kiếm, sắp xếp, lọc**

### Chức năng nâng cao
| Chức năng | Cách hoạt động |
|---|---|
| Gửi mail | Chào mừng khi đăng ký, xác nhận đơn hàng, quên mật khẩu, nâng cấp Premium, xác nhận liên hệ |
| Premium + thanh toán | VNPay sandbox. Chưa cấu hình VNPay thì tự dùng trang thanh toán giả lập để demo |
| Đăng nhập OAuth | Google Sign-In, backend xác minh ID token bằng `google-auth-library` |
| Docker | `docker-compose.yml`: mysql + backend + frontend (nginx) |
| Hosting | Xem phần bên dưới |

## Cấu hình các dịch vụ ngoài (file `backend/.env`)

**Gửi mail bằng Gmail**
1. Bật xác minh 2 bước cho tài khoản Gmail.
2. Vào https://myaccount.google.com/apppasswords tạo App Password.
3. Điền `MAIL_USER=email@gmail.com`, `MAIL_PASS=<app password 16 ký tự>`.
Nếu để trống, nội dung email được in ra console của backend (tiện khi dev).

**Đăng nhập Google**
1. https://console.cloud.google.com → APIs & Services → Credentials → *Create OAuth client ID* (Web application).
2. *Authorized JavaScript origins*: `http://localhost:5173`, `http://localhost:8080` và domain khi deploy.
3. Điền Client ID vào `GOOGLE_CLIENT_ID` (backend) và `VITE_GOOGLE_CLIENT_ID` (frontend `.env`, hoặc biến `GOOGLE_CLIENT_ID` ở file `.env` gốc khi chạy docker).

**VNPay sandbox**
1. Đăng ký tại https://sandbox.vnpayment.vn/devreg/ để nhận `vnp_TmnCode` và `vnp_HashSecret`.
2. Điền `VNP_TMN_CODE`, `VNP_HASH_SECRET`. `SERVER_URL` phải là địa chỉ mà trình duyệt truy cập được backend
   (VNPay redirect về `SERVER_URL/api/payments/vnpay-return`).
3. Thẻ test: xem trang hướng dẫn của VNPay sandbox (ngân hàng NCB).

## Triển khai lên hosting

Hướng dẫn chi tiết từng bước (Aiven + Render + Vercel, miễn phí): [docs/DEPLOY.md](docs/DEPLOY.md).

Tóm tắt:

1. **Database**: tạo MySQL trên Railway / Aiven / TiDB Cloud, lấy host, port, user, password.
2. **Backend** → Render (Web Service) hoặc Railway:
   - Root directory: `backend`, build `npm install`, start `npm start`.
   - Khai báo biến môi trường như `backend/.env.example` (DB_*, JWT_SECRET, CLIENT_URL = domain frontend, SERVER_URL = domain backend...).
3. **Frontend** → Vercel / Netlify:
   - Root directory: `frontend`, build `npm run build`, output `dist`.
   - Biến môi trường: `VITE_API_URL=https://<domain-backend>/api`, `VITE_GOOGLE_CLIENT_ID=...`.
   - `frontend/vercel.json` đã cấu hình để React Router hoạt động khi F5.

Hoặc thuê 1 VPS, cài Docker và chạy `docker compose up -d --build` (đặt `CLIENT_URL`, `SERVER_URL` trong `.env` gốc là domain của bạn).

> Lưu ý: ảnh upload lưu ở ổ đĩa của server. Một số hosting miễn phí (Render free) xoá ổ đĩa khi khởi động lại – khi đó nên dùng link ảnh (dán URL) thay vì upload.

## API chính

| Method | Endpoint | Mô tả |
|---|---|---|
| POST | `/api/auth/register` · `/login` · `/admin-login` · `/google` | Đăng ký / đăng nhập |
| POST | `/api/auth/forgot-password` · `/reset-password` | Quên mật khẩu |
| GET/PUT | `/api/auth/me` · `/profile` · `/change-password` | Tài khoản |
| GET | `/api/products?q=&category=&minPrice=&maxPrice=&brand=&onSale=&sort=&order=&page=&limit=` | Danh sách sản phẩm |
| GET | `/api/products/:slug` | Chi tiết sản phẩm |
| GET | `/api/categories` | Danh mục |
| POST | `/api/orders` | Đặt hàng (có hoặc không đăng nhập) |
| GET | `/api/orders/track?code=&phone=` | Tra cứu đơn |
| GET/PUT | `/api/orders/my` · `/my/:code` · `/my/:code/cancel` | Đơn của tôi |
| POST | `/api/payments/premium` · `/payments/order/:code` | Tạo thanh toán VNPay |
| GET | `/api/payments/vnpay-return` · `/vnpay-ipn` | VNPay gọi về |
| * | `/api/admin/...` | products, categories, orders, customers, accounts, roles, contacts, stats |

Tất cả API danh sách nhận `page`, `limit`, `sort`, `order` và trả về `{ items, pagination: { page, limit, total, totalPages } }`.
