# Hướng dẫn deploy lên hosting (miễn phí)

| Thành phần | Dịch vụ | Gói |
|---|---|---|
| Database MySQL | [Aiven](https://console.aiven.io) | Free |
| Backend (Express) | [Render](https://render.com) | Free |
| Frontend (React) | [Vercel](https://vercel.com) | Hobby (free) |

Cả 3 đều đăng nhập được bằng tài khoản GitHub. Làm theo đúng thứ tự: **Database → Backend → Frontend → quay lại sửa CLIENT_URL**.

---

## Bước 1. Tạo MySQL trên Aiven

1. Vào https://console.aiven.io, đăng ký / đăng nhập.
2. **Create service** → chọn **MySQL** → gói **Free** → chọn khu vực gần (vd: Singapore) → **Create**.
3. Đợi trạng thái chuyển sang **Running** (vài phút).
4. Ở tab **Overview → Connection information**, ghi lại: **Host**, **Port**, **User** (`avnadmin`), **Password**, **Database name** (`defaultdb`).

## Bước 2. Deploy backend lên Render

1. Vào https://dashboard.render.com, đăng nhập bằng GitHub, cho phép Render đọc repo `ITshop`.
2. **New → Blueprint** → chọn repo `ITshop` → Render đọc file `render.yaml`.
3. Điền các biến:
   | Biến | Giá trị |
   |---|---|
   | DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME | lấy từ Aiven ở bước 1 |
   | SERVER_URL | `https://itshop-api.onrender.com` (đúng tên service Render hiển thị) |
   | CLIENT_URL | tạm điền `http://localhost:5173`, sửa lại ở bước 4 |
   | MAIL_*, GOOGLE_CLIENT_ID, VNP_* | để trống nếu chưa có |
4. **Apply**. Đợi build xong, mở `https://<tên-service>.onrender.com/api/health` thấy `{"status":"ok"}` là được.
   Lần chạy đầu backend tự tạo bảng và dữ liệu mẫu.

> Gói free của Render sẽ "ngủ" sau 15 phút không có người dùng; lần truy cập đầu tiên sau đó mất khoảng 1 phút để khởi động. Trước khi demo nên mở web trước vài phút.

## Bước 3. Deploy frontend lên Vercel

1. Vào https://vercel.com/new, đăng nhập bằng GitHub, **Import** repo `ITshop`.
2. **Root Directory**: chọn `frontend`. Framework: **Vite** (tự nhận).
3. **Environment Variables**:
   | Biến | Giá trị |
   |---|---|
   | VITE_API_URL | `https://<tên-service>.onrender.com/api` |
   | VITE_GOOGLE_CLIENT_ID | để trống nếu chưa có |
4. **Deploy**. Ghi lại domain, vd: `https://itshop-xyz.vercel.app`.

## Bước 4. Cập nhật CLIENT_URL

Quay lại Render → service `itshop-api` → **Environment** → sửa `CLIENT_URL` thành domain Vercel ở bước 3
(không có dấu `/` ở cuối) → **Save changes** (Render tự deploy lại).

Biến này dùng cho CORS (cho phép frontend gọi API), link trong email và trang kết quả sau khi thanh toán.

---

## Bật các chức năng nâng cao trên hosting

- **Gửi mail**: điền `MAIL_USER`, `MAIL_PASS` (Gmail App Password) trên Render.
- **Đăng nhập Google**: tạo OAuth Client ID, thêm domain Vercel vào *Authorized JavaScript origins*, rồi điền
  `GOOGLE_CLIENT_ID` (Render) và `VITE_GOOGLE_CLIENT_ID` (Vercel → phải **Redeploy** frontend vì biến `VITE_` được gắn lúc build).
- **VNPay**: điền `VNP_TMN_CODE`, `VNP_HASH_SECRET` trên Render. VNPay sẽ redirect về `SERVER_URL/api/payments/vnpay-return`.

## Bảo mật khi chạy public

Mật khẩu demo (`admin123`, `staff123`, `123456`) được ghi công khai trong README, nên trên hosting backend tự bảo vệ:

| Cơ chế | Hoạt động |
|---|---|
| Tài khoản demo | Khi khởi động, nếu `SERVER_URL` không phải localhost và tài khoản demo vẫn dùng mật khẩu mặc định → **tự khoá**. Đặt biến `ADMIN_PASSWORD`, `STAFF_PASSWORD`, `DEMO_CUSTOMER_PASSWORD` (≥ 8 ký tự) trên Render để đổi mật khẩu và mở lại. |
| Chống dò mật khẩu | Đăng nhập / đăng ký / quên mật khẩu / liên hệ: tối đa 20 lần mỗi 15 phút mỗi IP. Toàn bộ API: 300 request/phút/IP. |
| Thanh toán giả lập | Chỉ bật khi chạy localhost (hoặc đặt `ALLOW_MOCK_PAYMENT=true`). Trên hosting chưa có VNPay thì chỉ cho thanh toán COD. |
| Header bảo mật | `helmet` (X-Content-Type-Options, HSTS, ...). |

Tạm dừng web: Render → service → Settings → **Suspend Web Service** (bật lại bằng **Resume Web Service**).

## Lưu ý

- Ổ đĩa của Render free bị xoá khi khởi động lại, nên **ảnh upload sẽ mất**. Khi thêm sản phẩm trên hosting, hãy dán link ảnh thay vì upload file. Ảnh của dữ liệu mẫu nằm sẵn trong repo nên không bị mất.
- Mỗi lần `git push` lên nhánh `main`, Render và Vercel tự deploy lại.
