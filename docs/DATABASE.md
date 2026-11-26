# Thiết kế cơ sở dữ liệu

Sơ đồ ERD (viết bằng Mermaid – xem trực tiếp trên GitHub, hoặc dán vào https://mermaid.live để xuất ảnh PNG/SVG nét cho báo cáo).

```mermaid
erDiagram
    roles ||--o{ users : "có"
    users ||--o{ orders : "đặt (có thể null)"
    categories ||--o{ products : "chứa"
    orders ||--|{ order_items : "gồm"
    products ||--o{ order_items : "thuộc"
    users ||--o{ payments : "thanh toán"
    orders ||--o{ payments : "thanh toán"

    roles {
        int id PK
        varchar name UK "admin, staff, warehouse, customer..."
        varchar description
        json permissions "danh sách quyền"
    }
    users {
        int id PK
        varchar fullName
        varchar email UK
        varchar password "bcrypt, null nếu dùng Google"
        varchar phone
        varchar address
        varchar avatar
        varchar googleId
        boolean isActive "false = bị khoá"
        datetime premiumUntil
        varchar resetToken
        datetime resetTokenExpires
        int roleId FK
    }
    categories {
        int id PK
        varchar name UK
        varchar slug UK
        text description
        varchar icon
    }
    products {
        int id PK
        varchar name
        varchar slug UK
        varchar brand
        int price
        int salePrice "null = không giảm giá"
        int stock
        varchar image
        text description
        boolean isActive
        int sold
        int categoryId FK
    }
    orders {
        int id PK
        varchar code UK
        int userId FK "null = khách vãng lai"
        varchar customerName
        varchar phone
        varchar email
        varchar address
        varchar note
        int subtotal
        int discount
        int total
        enum status "pending, preparing, shipping, delivered, completed, cancelled"
        enum paymentMethod "COD, VNPAY"
        enum paymentStatus "unpaid, paid, failed"
    }
    order_items {
        int id PK
        int orderId FK
        int productId FK
        varchar productName "lưu lại lúc mua"
        varchar productImage
        int price "đơn giá lúc mua"
        int quantity
    }
    payments {
        int id PK
        enum type "premium, order"
        varchar txnRef UK
        int amount
        enum status "pending, success, failed"
        varchar bankCode
        varchar transactionNo
        int userId FK
        int orderId FK
    }
    contacts {
        int id PK
        varchar name
        varchar email
        varchar phone
        varchar subject
        text message
        boolean isRead
    }
```

## Giải thích một số quyết định thiết kế

- **Một bảng `users` cho cả khách hàng và quản trị viên**, phân biệt bằng `roleId`. Role `customer` không vào được trang quản trị; role `admin` luôn toàn quyền; các role khác (staff, warehouse, ...) có quyền theo mảng `permissions`.
- **`orders.userId` cho phép NULL** để hỗ trợ đặt hàng nhanh không cần tài khoản.
- **`order_items` lưu lại tên, ảnh, giá tại thời điểm mua** – sau này sản phẩm đổi giá hay bị xoá thì đơn cũ vẫn đúng.
- **Sản phẩm đã có trong đơn hàng thì không xoá hẳn**, chỉ ẩn (`isActive = false`).
- **Đặt hàng dùng transaction + khoá dòng (`SELECT ... FOR UPDATE`)**: kiểm tra tồn kho, trừ kho và tạo đơn cùng thành công hoặc cùng thất bại. Huỷ đơn thì hoàn lại tồn kho.
- **Giá luôn do server tính** từ database, frontend chỉ gửi `productId` + `quantity`.
- **Doanh thu** được tính từ các đơn không bị huỷ và (đã giao / hoàn thành hoặc đã thanh toán online).

## Luồng trạng thái đơn hàng

```mermaid
stateDiagram-v2
    [*] --> pending: Khách đặt hàng
    pending --> preparing: Admin xác nhận
    preparing --> shipping: Giao cho vận chuyển
    shipping --> delivered: Giao thành công
    delivered --> completed: Hoàn tất
    pending --> cancelled: Khách / admin huỷ
    preparing --> cancelled: Khách / admin huỷ
    shipping --> cancelled: Admin huỷ (giao thất bại)
    completed --> [*]
    cancelled --> [*]
```

## Luồng thanh toán VNPay

```mermaid
sequenceDiagram
    actor K as Khách hàng
    participant FE as Frontend (React)
    participant BE as Backend (Express)
    participant VN as VNPay
    K->>FE: Bấm "Nâng cấp Premium" / đặt hàng VNPay
    FE->>BE: POST /api/payments/premium
    BE->>BE: Tạo bản ghi payments (pending), ký HMAC-SHA512
    BE-->>FE: paymentUrl
    FE->>VN: Chuyển hướng tới paymentUrl
    K->>VN: Nhập thẻ, xác nhận
    VN->>BE: Redirect GET /api/payments/vnpay-return?...&vnp_SecureHash
    BE->>BE: Kiểm tra chữ ký + số tiền, cập nhật payment, cộng Premium / đánh dấu đơn đã trả
    BE-->>FE: Redirect /payment/result?status=success
```
