# ĐẶC TẢ KIẾN TRÚC KỸ THUẬT & THIẾT KẾ HỆ THỐNG (SYSTEM ARCHITECTURE & DESIGN)

**Dự án:** Hotel Booking & Management System (1 khách sạn duy nhất, ~30 phòng `P101`, `P102`...)  
**Tài liệu căn cứ:** [PROJECT REQUIREMENTS.pdf](file:///c:/it/PROJECT%20REQUIREMENTS.pdf) | [AGENTS.md](file:///c:/it/AGENTS.md) | [hotel-booking-workflow SKILL](file:///c:/it/.agents/skills/hotel-booking-workflow/SKILL.md)  
**Trạng thái:** Giai đoạn 0 — Phân tích & Thiết kế Kiến trúc (Chưa viết mã nguồn triển khai)

---

## 1. SƠ ĐỒ KIẾN TRÚC TỔNG THỂ (SYSTEM ARCHITECTURE)

Hệ thống áp dụng kiến trúc **3-Tier Client-Server RESTful Architecture**, đảm bảo mọi tính toán giá, kiểm tra trùng lịch, phân quyền và xác nhận thanh toán đều đặt tại Backend & MySQL 8:

```text
+-----------------------------------------------------------------------------+
|                    PRESENTATION TIER (React.js + Tailwind)                  |
|  • Public / Customer SPA: Home, Rooms, Details, 7-Step Booking, My Bookings |
|  • Admin SPA: Dashboard (11 KPI + 4 Charts), Rooms/Images, Bookings,        |
|               Master Timeline Booking Calendar (5 colors), Payments         |
+--------------------------------------+--------------------------------------+
                                       | HTTPS / REST JSON (Axios + JWT + CSRF)
                                       v
+-----------------------------------------------------------------------------+
|                APPLICATION TIER (Node.js + Express.js API)                  |
|  [Middlewares] Helmet -> CORS -> RateLimiter -> Auth(JWT) -> RBAC -> Zod    |
|  [Modules] Auth | Users | Rooms & Images | Booking Engine | Calendar |      |
|            Payments (VNPay + Pay@Hotel) | Reports | Reviews | Notifications |
|  [Background Jobs] Hold-Expiry Job (1 min) | Check-in Reminder Job (daily)  |
+--------------+-----------------------------------+--------------------------+
               | mysql2/promise (ACID Pool)        | HTTPS / SMTP
               v                                   v
+------------------------------+   +------------------------------------------+
|     DATA TIER (MySQL 8)      |   |            EXTERNAL SERVICES             |
|  • Engine: InnoDB (ACID)     |   |  • VNPay Sandbox/Prod (HMAC-SHA512 IPN)  |
|  • 10 Normalized Tables      |   |  • Cloudinary (Illustrative/Real Images) |
|  • Row Lock (FOR UPDATE)     |   |  • SMTP Mailer (7 Lifecycle Emails)      |
+------------------------------+   +------------------------------------------+
```

### Phân tích 9 Luồng Nghiệp vụ Cốt lõi (Yêu cầu 1)
1. **Đăng ký, Đăng nhập & Quản lý tài khoản:** Khách đăng ký với `email` (unique) + mật khẩu mạnh; Backend băm bằng `Argon2id`/`bcrypt` (cost $\ge 12$), gửi email chào mừng. Đăng nhập có `rate limiting` + khóa tạm thời khi sai quá 5 lần (`failed_login_attempts`, `locked_until`), cấp Access Token ngắn hạn + Refresh Token trong `HttpOnly` cookie. Khách cập nhật hồ sơ/đổi mật khẩu chỉ tác động trên `req.user.id`.
2. **Tìm kiếm phòng đa tiêu chí:** Tìm theo `check_in`, `check_out`, `adults`, `children`, `room_type_id`, khoảng giá, tiện nghi. Nếu có khoảng ngày, Backend loại trừ các phòng vật lý có lịch giao nhau hoặc đang bảo trì.
3. **Kiểm tra tình trạng phòng trống theo thời gian thực:** Truy vấn trực tiếp MySQL kiểm tra đồng thời `rooms.status = 'ACTIVE'`, `room_blocks` (`is_active = 1`) và `booking_rooms` thuộc đơn đang hiệu lực (`CONFIRMED`, `CHECKED_IN`, `PENDING_CONFIRMATION`, hoặc `PENDING_PAYMENT` còn hạn `hold_expires_at > NOW()`).
4. **Đặt phòng (7 bước) & Chọn phương thức thanh toán:** Khách chọn phòng vật lý/loại phòng $\rightarrow$ chọn ngày $\rightarrow$ nhập số khách $\rightarrow$ nhập thông tin liên hệ $\rightarrow$ Backend tính và trả về bảng giá chi tiết (`room_subtotal`, `tax_amount`, `surcharge_amount`, `total_amount`) cùng chính sách đặt/hủy/hoàn tiền $\rightarrow$ khách đồng ý chính sách và chọn `VNPAY` hoặc `PAY_AT_HOTEL` $\rightarrow$ xác nhận tạo đơn.
5. **Xử lý thanh toán trực tuyến & tại khách sạn:**
   - *VNPay:* Tạo booking `PENDING_PAYMENT` + `payment_status = PENDING` + giữ chỗ 15 phút $\rightarrow$ sinh URL thanh toán có chữ ký `HMAC-SHA512`. Return URL chỉ để hiển thị trạng thái chờ/đối soát; **chỉ IPN/Webhook hợp lệ (đã xác thực chữ ký + khớp số tiền + idempotent)** mới được chuyển sang `CONFIRMED` + `SUCCESS` và gửi email.
   - *Pay at Hotel:* Tạo booking `PENDING_CONFIRMATION` (hoặc `CONFIRMED` theo chính sách) + `payment_status = UNPAID`. Khi khách đến quầy thanh toán, Admin ghi nhận thu tiền $\rightarrow$ `payment_status = SUCCESS`, lưu `recorded_by`.
6. **Theo dõi lịch sử & Lịch đặt phòng:** `My Bookings` lấy đơn của riêng `req.user.id`, lọc theo `PENDING_CONFIRMATION`/`PENDING_PAYMENT`, `CONFIRMED`, `CHECKED_OUT`, `CANCELLED`/`EXPIRED`; hỗ trợ chuyển đổi 2 chế độ **Booking List** và **Booking Calendar (FullCalendar)**.
7. **Hủy đặt phòng theo chính sách:** Kiểm tra quyền sở hữu (`booking.user_id === req.user.id`) và trạng thái hợp lệ (không hủy đơn đã `CHECKED_IN`/`CHECKED_OUT`/`CANCELLED`/`EXPIRED`). Áp dụng chính sách hoàn tiền theo mốc thời gian trước check-in, chuyển `booking_status = CANCELLED`, cập nhật `payment_status` (`REFUNDED`/`PARTIALLY_REFUNDED` nếu đã trả VNPay và đủ điều kiện), giải phóng phòng ngay lập tức, ghi log và gửi email.
8. **Quản trị Admin (Phòng, Khách hàng, Đơn đặt, Thanh toán):** Admin quản lý ~30 phòng (`P101`...), đổi ảnh minh họa $\rightarrow$ ảnh thật trong `room_images`, chuyển phòng sang bảo trì/ngừng khai thác (cấm xóa cứng phòng có lịch sử booking); xem danh sách khách hàng + lịch sử đơn/giao dịch; duyệt/từ chối/hủy đơn; theo dõi giao dịch thất bại, hoàn tiền và đối soát.
9. **Check-in & Check-out:** Chỉ cho Check-in các đơn `CONFIRMED` (chuyển sang `CHECKED_IN`, ghi `checked_in_at`). Chỉ Check-out đơn `CHECKED_IN` (bắt buộc `payment_status = SUCCESS` hoặc Admin xác nhận thu đủ tại quầy trước khi hoàn tất `CHECKED_OUT`), mở quyền viết 1 `review` thật cho đơn đó. Mọi thao tác đều ghi `booking_status_logs`.

---

## 2. SƠ ĐỒ ERD (ENTITY RELATIONSHIP DIAGRAM)

```mermaid
erDiagram
    users ||--o{ bookings : "user_id"
    users ||--o{ room_images : "uploaded_by"
    users ||--o{ room_blocks : "created_by"
    users ||--o{ payments : "recorded_by"
    users ||--o{ booking_status_logs : "changed_by"
    users ||--o{ reviews : "user_id"

    room_types ||--o{ rooms : "room_type_id"
    room_types ||--o{ room_images : "room_type_id"
    room_types ||--o{ reviews : "room_type_id"

    rooms ||--o{ room_images : "room_id (optional)"
    rooms ||--o{ booking_rooms : "room_id"
    rooms ||--o{ room_blocks : "room_id"

    bookings ||--|{ booking_rooms : "booking_id"
    bookings ||--o{ payments : "booking_id"
    bookings ||--o{ booking_status_logs : "booking_id"
    bookings ||--o| reviews : "booking_id (1-1)"
```

---

## 3. MÔ TẢ CHI TIẾT DATABASE MYSQL 8 (10 BẢNG INNODB)

Quy chuẩn chung: Engine **`InnoDB`**, Charset **`utf8mb4_unicode_ci`**, tiền tệ **`DECIMAL(12,2)`**, lịch ngày **`DATE`**, dấu thời gian **`DATETIME`**. Hỗ trợ quản lý từng phòng vật lý (`P101`, `P102`, `P103`...).

### 3.1. `users` — Tài khoản Khách hàng & Quản trị
| Trường | Kiểu dữ liệu | Ràng buộc / Index | Ghi chú |
| :--- | :--- | :--- | :--- |
| `id` | `BIGINT UNSIGNED` | `PK, AUTO_INCREMENT` | Khóa chính |
| `full_name` | `VARCHAR(100)` | `NOT NULL` | Họ tên đầy đủ |
| `email` | `VARCHAR(150)` | `NOT NULL, UNIQUE (uq_users_email)` | Email đăng nhập |
| `password_hash` | `VARCHAR(255)` | `NOT NULL` | Băm Argon2id / bcrypt |
| `phone` | `VARCHAR(20)` | `NULL, INDEX (idx_users_phone)` | SĐT liên hệ |
| `role` | `ENUM('CUSTOMER','ADMIN')` | `NOT NULL DEFAULT 'CUSTOMER', INDEX (idx_users_role)` | Phân quyền RBAC |
| `is_active` | `BOOLEAN` | `NOT NULL DEFAULT TRUE` | Trạng thái khóa/mở tài khoản |
| `failed_login_attempts` | `TINYINT UNSIGNED` | `NOT NULL DEFAULT 0` | Đếm lần đăng nhập sai |
| `locked_until` | `DATETIME` | `NULL` | Thời điểm mở khóa nếu brute-force |
| `created_at`, `updated_at` | `DATETIME` | `NOT NULL DEFAULT CURRENT_TIMESTAMP` | Dấu thời gian |

### 3.2. `room_types` — Hạng phòng
| Trường | Kiểu dữ liệu | Ràng buộc / Index | Ghi chú |
| :--- | :--- | :--- | :--- |
| `id` | `BIGINT UNSIGNED` | `PK, AUTO_INCREMENT` | Khóa chính |
| `name` | `VARCHAR(100)` | `NOT NULL, UNIQUE (uq_room_types_name)` | VD: Standard, Deluxe, Suite |
| `slug` | `VARCHAR(120)` | `NOT NULL, UNIQUE (uq_room_types_slug)` | Định danh URL |
| `description` | `TEXT` | `NOT NULL` | Mô tả chi tiết hạng phòng |
| `base_price` | `DECIMAL(12,2)` | `NOT NULL` | Giá cơ bản / đêm |
| `tax_rate` | `DECIMAL(5,2)` | `NOT NULL DEFAULT 10.00` | % Thuế VAT |
| `service_fee_rate` | `DECIMAL(5,2)` | `NOT NULL DEFAULT 5.00` | % Phí dịch vụ / phụ phí |
| `max_adults` | `TINYINT UNSIGNED` | `NOT NULL` | Số người lớn tối đa |
| `max_children` | `TINYINT UNSIGNED` | `NOT NULL DEFAULT 0` | Số trẻ em tối đa |
| `max_guests` | `TINYINT UNSIGNED` | `NOT NULL` | Tổng số khách tối đa |
| `bed_count` | `TINYINT UNSIGNED` | `NOT NULL DEFAULT 1` | Số giường |
| `bed_description` | `VARCHAR(100)` | `NOT NULL` | VD: 1 Giường King |
| `area_sqm` | `DECIMAL(6,2)` | `NOT NULL` | Diện tích ($m^2$) |
| `amenities` | `JSON` | `NOT NULL` | Danh sách tiện nghi |
| `checkin_policy` | `TEXT` | `NOT NULL` | Chính sách nhận/trả phòng |
| `cancellation_policy` | `TEXT` | `NOT NULL` | Chính sách hủy & hoàn tiền |
| `created_at`, `updated_at` | `DATETIME` | `NOT NULL DEFAULT CURRENT_TIMESTAMP` | Dấu thời gian |

### 3.3. `rooms` — Phòng vật lý cụ thể (`P101`, `P102`...)
| Trường | Kiểu dữ liệu | Ràng buộc / Index | Ghi chú |
| :--- | :--- | :--- | :--- |
| `id` | `BIGINT UNSIGNED` | `PK, AUTO_INCREMENT` | Khóa chính |
| `room_code` | `VARCHAR(20)` | `NOT NULL, UNIQUE (uq_rooms_code)` | Mã phòng riêng (`P101`, `P102`...) |
| `room_type_id` | `BIGINT UNSIGNED` | `NOT NULL, FK -> room_types(id) ON DELETE RESTRICT` | Thuộc hạng phòng |
| `floor` | `TINYINT UNSIGNED` | `NOT NULL, INDEX (idx_rooms_floor)` | Tầng (phục vụ lọc Calendar) |
| `custom_price` | `DECIMAL(12,2)` | `NULL` | Giá riêng nếu khác `base_price` |
| `status` | `ENUM('ACTIVE','MAINTENANCE','DISCONTINUED')` | `NOT NULL DEFAULT 'ACTIVE', INDEX (idx_rooms_type_status)` | Ngừng khai thác thay vì xóa cứng |
| `notes` | `VARCHAR(255)` | `NULL` | Ghi chú kỹ thuật/vị trí phòng |
| `created_at`, `updated_at` | `DATETIME` | `NOT NULL DEFAULT CURRENT_TIMESTAMP` | Dấu thời gian |

### 3.4. `room_images` — Ảnh minh họa & Ảnh thực tế
| Trường | Kiểu dữ liệu | Ràng buộc / Index | Ghi chú |
| :--- | :--- | :--- | :--- |
| `id` | `BIGINT UNSIGNED` | `PK, AUTO_INCREMENT` | Khóa chính |
| `room_type_id` | `BIGINT UNSIGNED` | `NOT NULL, FK -> room_types(id) ON DELETE CASCADE` | Bộ ảnh theo từng loại phòng |
| `room_id` | `BIGINT UNSIGNED` | `NULL, FK -> rooms(id) ON DELETE SET NULL` | Gắn ảnh thật riêng cho phòng (nếu có) |
| `image_url` | `VARCHAR(500)` | `NOT NULL` | URL Cloudinary |
| `cloudinary_public_id` | `VARCHAR(255)` | `NULL` | ID để Admin thay/xóa trên Cloudinary |
| `is_illustrative` | `BOOLEAN` | `NOT NULL DEFAULT TRUE` | `TRUE`: ảnh minh họa; `FALSE`: ảnh thật |
| `is_primary` | `BOOLEAN` | `NOT NULL DEFAULT FALSE` | Ảnh đại diện chính |
| `display_order` | `INT` | `NOT NULL DEFAULT 0` | Thứ tự hiển thị |
| `alt_text` | `VARCHAR(255)` | `NULL` | Mô tả ảnh chuẩn |
| `uploaded_by` | `BIGINT UNSIGNED` | `NULL, FK -> users(id) ON DELETE SET NULL` | Admin đã tải lên |
| `created_at` | `DATETIME` | `NOT NULL DEFAULT CURRENT_TIMESTAMP` | Index: `idx_rimg_type (room_type_id, is_primary, display_order)`, `idx_rimg_room (room_id)` |

### 3.5. `bookings` — Đơn đặt phòng
| Trường | Kiểu dữ liệu | Ràng buộc / Index | Ghi chú |
| :--- | :--- | :--- | :--- |
| `id` | `BIGINT UNSIGNED` | `PK, AUTO_INCREMENT` | Khóa chính |
| `booking_code` | `VARCHAR(30)` | `NOT NULL, UNIQUE (uq_bookings_code)` | Mã đơn (VD: `BK202612160001`) |
| `user_id` | `BIGINT UNSIGNED` | `NOT NULL, FK -> users(id) ON DELETE RESTRICT` | Khách hàng sở hữu đơn |
| `guest_name`, `guest_email`, `guest_phone` | `VARCHAR(100/150/20)` | `NOT NULL` | Thông tin người nhận phòng |
| `adults_count`, `children_count` | `TINYINT UNSIGNED` | `NOT NULL` | Số người lớn, trẻ em |
| `check_in_date`, `check_out_date` | `DATE` | `NOT NULL, CHECK (check_out_date > check_in_date)` | Ngày nhận & trả phòng |
| `nights_count` | `SMALLINT UNSIGNED` | `NOT NULL` | Số đêm lưu trú |
| `room_subtotal` | `DECIMAL(12,2)` | `NOT NULL` | Tổng tiền phòng gốc |
| `tax_amount` | `DECIMAL(12,2)` | `NOT NULL` | Thuế VAT tính tại Backend |
| `surcharge_amount` | `DECIMAL(12,2)` | `NOT NULL DEFAULT 0.00` | Phí dịch vụ / phụ phí |
| `total_amount` | `DECIMAL(12,2)` | `NOT NULL` | Tổng tiền cuối cùng |
| `payment_method` | `ENUM('VNPAY','PAY_AT_HOTEL')` | `NOT NULL` | Hình thức thanh toán |
| `booking_status` | `ENUM('PENDING_PAYMENT','PENDING_CONFIRMATION','CONFIRMED','CHECKED_IN','CHECKED_OUT','CANCELLED','EXPIRED')` | `NOT NULL` | 7 trạng thái đặt phòng tách biệt |
| `payment_status` | `ENUM('UNPAID','PENDING','SUCCESS','FAILED','REFUNDED','PARTIALLY_REFUNDED')` | `NOT NULL DEFAULT 'UNPAID'` | 6 trạng thái thanh toán tách biệt |
| `hold_expires_at` | `DATETIME` | `NULL` | Hạn giữ chỗ thanh toán online |
| `policy_accepted_at` | `DATETIME` | `NOT NULL` | Thời điểm khách xác nhận chính sách |
| `special_requests` | `TEXT` | `NULL` | Ghi chú của khách |
| `checked_in_at`, `checked_out_at`, `cancelled_at` | `DATETIME` | `NULL` | Dấu thời gian nghiệp vụ |
| `cancellation_reason` | `VARCHAR(255)` | `NULL` | Lý do hủy/từ chối |
| `created_at`, `updated_at` | `DATETIME` | `NOT NULL DEFAULT CURRENT_TIMESTAMP` | Index: `idx_bk_user_status (user_id, booking_status)`, `idx_bk_status_dates (booking_status, check_in_date, check_out_date)`, `idx_bk_hold_exp (booking_status, hold_expires_at)` |

### 3.6. `booking_rooms` — Chi tiết Phòng thuộc Đơn đặt
| Trường | Kiểu dữ liệu | Ràng buộc / Index | Ghi chú |
| :--- | :--- | :--- | :--- |
| `id` | `BIGINT UNSIGNED` | `PK, AUTO_INCREMENT` | Khóa chính |
| `booking_id` | `BIGINT UNSIGNED` | `NOT NULL, FK -> bookings(id) ON DELETE CASCADE` | Thuộc đơn đặt |
| `room_id` | `BIGINT UNSIGNED` | `NOT NULL, FK -> rooms(id) ON DELETE RESTRICT` | Phòng vật lý cụ thể (`P101`...) |
| `check_in_date`, `check_out_date` | `DATE` | `NOT NULL, CHECK (check_out_date > check_in_date)` | Khoảng ngày chiếm phòng |
| `price_per_night` | `DECIMAL(12,2)` | `NOT NULL` | Snapshot đơn giá tại thời điểm đặt |
| `subtotal` | `DECIMAL(12,2)` | `NOT NULL` | `price_per_night * nights` |
| `created_at` | `DATETIME` | `NOT NULL DEFAULT CURRENT_TIMESTAMP` | Index: `idx_br_room_dates (room_id, check_in_date, check_out_date)`, `idx_br_booking (booking_id)` |

### 3.7. `payments` — Giao dịch Thanh toán
| Trường | Kiểu dữ liệu | Ràng buộc / Index | Ghi chú |
| :--- | :--- | :--- | :--- |
| `id` | `BIGINT UNSIGNED` | `PK, AUTO_INCREMENT` | Khóa chính |
| `booking_id` | `BIGINT UNSIGNED` | `NOT NULL, FK -> bookings(id) ON DELETE RESTRICT` | Thuộc đơn đặt |
| `payment_method` | `ENUM('VNPAY','PAY_AT_HOTEL')` | `NOT NULL` | Kênh thanh toán |
| `transaction_ref` | `VARCHAR(64)` | `NOT NULL, UNIQUE (uq_pay_txn_ref)` | Mã giao dịch merchant (`vnp_TxnRef`) |
| `gateway_transaction_no` | `VARCHAR(100)` | `NULL` | Mã giao dịch từ VNPay (`vnp_TransactionNo`) |
| `amount` | `DECIMAL(12,2)` | `NOT NULL` | Số tiền giao dịch |
| `refunded_amount` | `DECIMAL(12,2)` | `NOT NULL DEFAULT 0.00` | Số tiền đã hoàn |
| `payment_status` | `ENUM('UNPAID','PENDING','SUCCESS','FAILED','REFUNDED','PARTIALLY_REFUNDED')` | `NOT NULL` | Trạng thái giao dịch |
| `gateway_response_code` | `VARCHAR(20)` | `NULL` | Mã phản hồi (`00`, `24`...) |
| `signature_verified` | `BOOLEAN` | `NOT NULL DEFAULT FALSE` | Đã xác thực HMAC-SHA512 |
| `callback_payload` | `JSON` | `NULL` | Dữ liệu webhook đã lọc bỏ nhạy cảm (0 thẻ/CVV) |
| `paid_at` | `DATETIME` | `NULL` | Thời điểm thanh toán thành công |
| `recorded_by` | `BIGINT UNSIGNED` | `NULL, FK -> users(id) ON DELETE SET NULL` | Admin ghi nhận nếu thu tại quầy |
| `note` | `VARCHAR(255)` | `NULL` | Ghi chú đối soát / hoàn tiền |
| `created_at`, `updated_at` | `DATETIME` | `NOT NULL DEFAULT CURRENT_TIMESTAMP` | Index: `idx_pay_booking (booking_id, payment_status)`, `idx_pay_status_date (payment_status, created_at)` |

### 3.8. `room_blocks` — Khóa Bảo trì / Khóa Lịch Phòng
| Trường | Kiểu dữ liệu | Ràng buộc / Index | Ghi chú |
| :--- | :--- | :--- | :--- |
| `id` | `BIGINT UNSIGNED` | `PK, AUTO_INCREMENT` | Khóa chính |
| `room_id` | `BIGINT UNSIGNED` | `NOT NULL, FK -> rooms(id) ON DELETE CASCADE` | Phòng bị khóa |
| `block_type` | `ENUM('MAINTENANCE','INSPECTION','ADMIN_HOLD')` | `NOT NULL DEFAULT 'MAINTENANCE'` | Loại khóa lịch |
| `start_date`, `end_date` | `DATE` | `NOT NULL, CHECK (end_date > start_date)` | Khoảng ngày khóa `[start, end)` |
| `reason` | `VARCHAR(255)` | `NOT NULL` | Lý do khóa |
| `is_active` | `BOOLEAN` | `NOT NULL DEFAULT TRUE` | Còn hiệu lực hay đã mở khóa |
| `created_by` | `BIGINT UNSIGNED` | `NOT NULL, FK -> users(id) ON DELETE RESTRICT` | Admin tạo khóa |
| `created_at`, `updated_at` | `DATETIME` | `NOT NULL DEFAULT CURRENT_TIMESTAMP` | Index: `idx_rblock_lookup (room_id, is_active, start_date, end_date)` |

### 3.9. `booking_status_logs` — Nhật ký Chuyển Trạng thái (Bất biến)
| Trường | Kiểu dữ liệu | Ràng buộc / Index | Ghi chú |
| :--- | :--- | :--- | :--- |
| `id` | `BIGINT UNSIGNED` | `PK, AUTO_INCREMENT` | Khóa chính |
| `booking_id` | `BIGINT UNSIGNED` | `NOT NULL, FK -> bookings(id) ON DELETE CASCADE` | Đơn thay đổi |
| `from_booking_status`, `to_booking_status` | `VARCHAR(30)` | `NULL / NOT NULL` | Trạng thái booking cũ $\rightarrow$ mới |
| `from_payment_status`, `to_payment_status` | `VARCHAR(30)` | `NULL / NOT NULL` | Trạng thái payment cũ $\rightarrow$ mới |
| `changed_by` | `BIGINT UNSIGNED` | `NULL, FK -> users(id) ON DELETE SET NULL` | ID người thao tác (`NULL` nếu hệ thống/webhook) |
| `actor_role` | `ENUM('CUSTOMER','ADMIN','SYSTEM','VNPAY_WEBHOOK')` | `NOT NULL` | Tác nhân thực hiện |
| `note` | `VARCHAR(255)` | `NULL` | Lý do / chi tiết sự kiện |
| `created_at` | `DATETIME` | `NOT NULL DEFAULT CURRENT_TIMESTAMP` | Index: `idx_bslog_booking (booking_id, created_at)` |

### 3.10. `reviews` — Đánh giá Thật sau Lưu trú
| Trường | Kiểu dữ liệu | Ràng buộc / Index | Ghi chú |
| :--- | :--- | :--- | :--- |
| `id` | `BIGINT UNSIGNED` | `PK, AUTO_INCREMENT` | Khóa chính |
| `booking_id` | `BIGINT UNSIGNED` | `NOT NULL, UNIQUE (uq_reviews_booking), FK -> bookings(id) ON DELETE RESTRICT` | 1 đơn `CHECKED_OUT` = tối đa 1 review |
| `user_id` | `BIGINT UNSIGNED` | `NOT NULL, FK -> users(id) ON DELETE RESTRICT` | Chủ đơn |
| `room_type_id` | `BIGINT UNSIGNED` | `NOT NULL, FK -> room_types(id) ON DELETE RESTRICT` | Loại phòng được đánh giá |
| `rating` | `TINYINT UNSIGNED` | `NOT NULL, CHECK (rating BETWEEN 1 AND 5)` | Điểm sao 1–5 |
| `comment` | `TEXT` | `NOT NULL` | Nội dung đánh giá |
| `is_published` | `BOOLEAN` | `NOT NULL DEFAULT TRUE` | Trạng thái hiển thị |
| `created_at`, `updated_at` | `DATETIME` | `NOT NULL DEFAULT CURRENT_TIMESTAMP` | Index: `idx_rev_type_pub (room_type_id, is_published, created_at)` |

---

## 4. DANH SÁCH BACKEND API (8 NHÓM — RESTFUL JSON)

Quy ước phản hồi chuẩn: `{ success: true|false, message, data, meta }`. Tất cả endpoint có dữ liệu riêng tư đều kiểm tra JWT và quyền tại Backend.

| Nhóm | Method | Endpoint | Input chính | Output chính | Quyền |
| :--- | :---: | :--- | :--- | :--- | :---: |
| **Auth** | `POST` | `/api/auth/register` | `full_name, email, phone, password` | User info (không trả hash), thông báo | Public |
| | `POST` | `/api/auth/login` | `email, password` | `accessToken`, `user`, set Refresh `HttpOnly` cookie | Public (Rate-limit) |
| | `POST` | `/api/auth/refresh` | Cookie `refreshToken` | `accessToken` mới | Authenticated |
| | `POST` | `/api/auth/logout` | Cookie `refreshToken` | Xóa cookie, `200 OK` | Authenticated |
| **User** | `GET` | `/api/users/me` | JWT | Thông tin tài khoản hiện tại | `CUSTOMER`, `ADMIN` |
| | `PUT` | `/api/users/me` | `full_name, phone` | Hồ sơ đã cập nhật | `CUSTOMER`, `ADMIN` |
| | `PUT` | `/api/users/me/password` | `current_password, new_password` | Xác nhận đổi mật khẩu | `CUSTOMER`, `ADMIN` |
| **Room** | `GET` | `/api/room-types` | *(none)* | Các hạng phòng + chính sách + ảnh minh họa | Public |
| | `GET` | `/api/rooms` | `check_in, check_out, adults, children, room_type_id, min_price, max_price, amenities` | Danh sách phòng khả dụng, giá/đêm, cờ `is_illustrative` | Public |
| | `GET` | `/api/rooms/:id` | `id` (Param) | Chi tiết phòng, bộ ảnh, chính sách, đánh giá thật | Public |
| | `GET` | `/api/policies` | *(none)* | Chính sách đặt, hủy và hoàn tiền công khai | Public |
| **Booking** | `POST` | `/api/bookings/quote` | `room_ids[], check_in, check_out, adults, children` | Chi tiết giá Backend tính (room, tax, surcharge, total) + chính sách | `CUSTOMER` |
| | `POST` | `/api/bookings` | `room_ids[], check_in, check_out, guest_info, payment_method, policy_accepted` | Booking đã tạo (Transaction + `FOR UPDATE`), `hold_expires_at` | `CUSTOMER` (Rate-limit) |
| | `GET` | `/api/bookings/my` | `status, page, limit` | Danh sách đơn của riêng `req.user.id` | `CUSTOMER` |
| | `GET` | `/api/bookings/:code` | `code` | Chi tiết đơn + phòng + thanh toán (check IDOR `user_id`) | `CUSTOMER` (Own) |
| | `POST` | `/api/bookings/:code/cancel` | `reason` | Cập nhật `CANCELLED`, thông tin hoàn tiền (nếu có) | `CUSTOMER` (Own) |
| | `POST` | `/api/bookings/:code/review` | `rating (1-5), comment` | Đánh giá đã tạo (chỉ cho đơn `CHECKED_OUT`) | `CUSTOMER` (Own) |
| **Calendar** | `GET` | `/api/calendar/rooms/:id` | `from, to` | Các khoảng ngày bận/bảo trì (ẩn PII khách) | Public |
| | `GET` | `/api/calendar/my-bookings` | `from, to` | Sự kiện lịch lưu trú của riêng khách | `CUSTOMER` |
| | `GET` | `/api/calendar/admin` | `from, to, view, floor, room_type_id, status` | Timeline ~30 phòng × ngày (kèm `bookings` & `room_blocks`, 5 màu) | `ADMIN` |
| | `POST` | `/api/calendar/admin/blocks` | `room_id, start_date, end_date, block_type, reason` | Tạo khóa phòng bảo trì (chặn nếu trùng booking active) | `ADMIN` |
| | `DELETE` | `/api/calendar/admin/blocks/:id` | `id` | Gỡ/tắt `is_active = false` cho block | `ADMIN` |
| **Payment** | `POST` | `/api/payments/vnpay/create-url` | `booking_code` | `paymentUrl` VNPay Sandbox/Prod (kiểm tra còn hạn giữ chỗ) | `CUSTOMER` (Own) |
| | `GET` | `/api/payments/vnpay/ipn` | Query params từ VNPay | `{ RspCode: '00', Message: 'Confirm Success' }` (Xác thực HMAC + Idempotent) | VNPay Server |
| | `GET` | `/api/payments/vnpay/return` | Query params từ VNPay | Trạng thái tham chiếu từ DB (không tự chốt thanh toán ở đây) | Public / `CUSTOMER` |
| | `GET` | `/api/payments/booking/:code` | `code` | Lịch sử giao dịch của đơn (check IDOR) | `CUSTOMER` (Own) / `ADMIN` |
| | `POST` | `/api/admin/payments/pay-at-hotel` | `booking_code, amount, note` | Ghi nhận thu tiền tại quầy (`SUCCESS`, `recorded_by`) | `ADMIN` |
| | `POST` | `/api/admin/payments/:id/refund` | `refund_amount, reason` | Cập nhật `REFUNDED` / `PARTIALLY_REFUNDED` + log | `ADMIN` |
| **Admin** | `GET/POST/PUT` | `/api/admin/room-types` | Thông số hạng phòng, giá, chính sách | CRUD hạng phòng | `ADMIN` |
| | `GET/POST/PUT` | `/api/admin/rooms` | `room_code, room_type_id, floor, custom_price, status` | CRUD phòng `P101...`, bảo trì/ngừng khai thác | `ADMIN` |
| | `POST/PATCH/DELETE` | `/api/admin/room-images` | Multipart ảnh (`file`), `room_type_id`, `room_id`, `is_illustrative`, `is_primary` | Upload Cloudinary, thay ảnh minh họa thành ảnh thật | `ADMIN` |
| | `GET` | `/api/admin/bookings` | `search, date_from, date_to, booking_status, payment_status` | Danh sách toàn bộ booking + phân trang | `ADMIN` |
| | `POST` | `/api/admin/bookings/:code/confirm` | `note` | `PENDING_CONFIRMATION` $\rightarrow$ `CONFIRMED` + email | `ADMIN` |
| | `POST` | `/api/admin/bookings/:code/reject` | `reason` | Từ chối đơn + giải phóng phòng + log | `ADMIN` |
| | `POST` | `/api/admin/bookings/:code/cancel` | `reason` | Hủy đơn từ phía quản lý + log + email | `ADMIN` |
| | `POST` | `/api/admin/bookings/:code/check-in` | *(optional note)* | `CONFIRMED` $\rightarrow$ `CHECKED_IN` + `checked_in_at` | `ADMIN` |
| | `POST` | `/api/admin/bookings/:code/check-out` | *(optional note)* | `CHECKED_IN` $\rightarrow$ `CHECKED_OUT` (check đã thanh toán đủ) | `ADMIN` |
| | `PATCH` | `/api/admin/bookings/:code/reassign-room` | `old_room_id, new_room_id` | Đổi phòng trong Transaction + `FOR UPDATE` chống trùng | `ADMIN` |
| | `GET` | `/api/admin/customers` & `/:id` | `search, page` | Danh sách khách hàng, chi tiết lịch sử booking & thanh toán | `ADMIN` |
| | `GET` | `/api/admin/payments` | `status, method, from, to` | Toàn bộ giao dịch, lọc giao dịch thất bại & đối soát | `ADMIN` |
| **Report** | `GET` | `/api/reports/dashboard` | `month, year` | 11 chỉ số KPI thực từ MySQL (trống, đặt, đang dùng, bảo trì, doanh thu ngày/tháng...) | `ADMIN` |
| | `GET` | `/api/reports/charts` | `year, from, to` | 4 bộ dữ liệu biểu đồ (doanh thu tháng, công suất phòng, số booking, phân bố trạng thái) | `ADMIN` |

---

## 5. LUỒNG NGHIỆP VỤ ĐẶT PHÒNG & CHỐNG TRÙNG LỊCH (BACKEND + MYSQL)

### 5.1. Quy tắc Nghiệp vụ & Validate Đầu vào (Backend)
1. **Kiểm tra ngày hợp lệ (múi giờ khách sạn `Asia/Ho_Chi_Minh`):**
   - `check_in_date >= today` (cấm đặt trong quá khứ).
   - `check_out_date > check_in_date` (tối thiểu 1 đêm).
2. **Quy ước nửa mở `[check_in_date, check_out_date)`:**
   - Hai khoảng thời gian giao nhau khi và chỉ khi:
     `existing.check_in_date < new.check_out_date AND existing.check_out_date > new.check_in_date`
   - Do đó, khách cũ trả phòng ngày `23/12` (`existing.check_out_date = 2026-12-23`) và khách mới nhận phòng ngày `23/12` (`new.check_in_date = 2026-12-23`) cho điều kiện `2026-12-23 > 2026-12-23` là **FALSE** $\rightarrow$ **Hợp lệ**.
3. **Trạng thái được tính là đang giữ/chiếm phòng:**
   - Booking có `booking_status IN ('CONFIRMED', 'CHECKED_IN', 'PENDING_CONFIRMATION')`, **HOẶC** (`booking_status = 'PENDING_PAYMENT'` AND `hold_expires_at > NOW()`).
   - Các đơn `CANCELLED`, `EXPIRED`, `CHECKED_OUT` **không** chiếm phòng.
   - Phòng có `rooms.status != 'ACTIVE'` hoặc có `room_blocks` (`is_active = TRUE` và giao ngày) **không** thể đặt.

### 5.2. Xử lý Đồng thời bằng MySQL Transaction + Row Locking (`SELECT ... FOR UPDATE`)
Khi **Khách A và Khách B cùng bấm đặt phòng `P101` từ `20/12` đến `23/12` tại cùng một thời điểm**:

1. Backend mở kết nối riêng từ Pool và chạy `await conn.beginTransaction()`.
2. **Khóa bi quan bản ghi phòng cha theo thứ tự ID tăng dần (tránh Deadlock):**
   ```sql
   SELECT r.id, r.room_code, r.status, r.custom_price,
          rt.base_price, rt.tax_rate, rt.service_fee_rate, rt.max_adults, rt.max_children, rt.max_guests
   FROM rooms r
   JOIN room_types rt ON rt.id = r.room_type_id
   WHERE r.id IN (?)
   ORDER BY r.id ASC
   FOR UPDATE;
   ```
   - Giao dịch đến trước (**Khách A**) chiếm giữ **Row Lock** trên dòng `rooms(P101)`.
   - Giao dịch đến sau (**Khách B**) bị InnoDB **tạm treo chờ** ngay tại câu `SELECT ... FOR UPDATE` cho đến khi Khách A `COMMIT` hoặc `ROLLBACK`.
3. **Kiểm tra lại khả dụng ngay trong Transaction:**
   - Kiểm tra `r.status = 'ACTIVE'` và sức chứa thỏa mãn `adults/children`.
   - Kiểm tra khóa bảo trì trong `room_blocks`:
     ```sql
     SELECT id FROM room_blocks
     WHERE room_id IN (?) AND is_active = TRUE
       AND start_date < ? AND end_date > ?
     LIMIT 1;
     ```
   - Kiểm tra trùng lịch trong `booking_rooms` + `bookings`:
     ```sql
     SELECT br.id FROM booking_rooms br
     JOIN bookings b ON b.id = br.booking_id
     WHERE br.room_id IN (?)
       AND br.check_in_date < ? AND br.check_out_date > ?
       AND (
         b.booking_status IN ('PENDING_CONFIRMATION', 'CONFIRMED', 'CHECKED_IN')
         OR (b.booking_status = 'PENDING_PAYMENT' AND b.hold_expires_at > NOW())
       )
     LIMIT 1;
     ```
4. **Tính giá tại Backend & Ghi dữ liệu:**
   - Nếu không có xung đột: Backend tự tính `nights`, `room_subtotal`, `tax_amount`, `surcharge_amount`, `total_amount` từ dữ liệu DB.
   - Nếu `VNPAY`: tạo đơn với `booking_status = 'PENDING_PAYMENT'`, `payment_status = 'PENDING'`, `hold_expires_at = NOW() + INTERVAL 15 MINUTE`.
   - Nếu `PAY_AT_HOTEL`: tạo đơn với `booking_status = 'PENDING_CONFIRMATION'`, `payment_status = 'UNPAID'`, `hold_expires_at = NULL`.
   - Chèn `bookings`, `booking_rooms`, `payments`, `booking_status_logs` $\rightarrow$ `COMMIT` (nhả Row Lock).
5. **Kết quả với Khách B:** Khi InnoDB mở khóa cho Khách B chạy tiếp bước 3, truy vấn `booking_rooms` lập tức phát hiện đơn của Khách A $\rightarrow$ Khách B thực hiện `ROLLBACK` và Backend trả về **`HTTP 409 Conflict`**: *"Phòng P101 vừa được đặt trong khoảng thời gian này."* Database tuyệt đối không phát sinh 2 booking hợp lệ trùng nhau.

### 5.3. Cơ chế Tự động Hết hạn Giữ chỗ (`Hold Expiration Job`)
* Cron job chạy mỗi **60 giây** ở Backend:
  ```sql
  START TRANSACTION;
  SELECT id FROM bookings
  WHERE booking_status = 'PENDING_PAYMENT' AND hold_expires_at <= NOW()
  FOR UPDATE SKIP LOCKED;
  -- Cập nhật sang booking_status = 'EXPIRED', payment_status = 'FAILED' (nếu chưa SUCCESS)
  -- Cập nhật bảng payments từ PENDING -> FAILED, ghi booking_status_logs (actor_role = 'SYSTEM')
  COMMIT;
  ```
* Dùng `SKIP LOCKED` giúp job nền không xung đột khóa với giao dịch Webhook VNPay nếu khách vừa thanh toán ở giây cuối.

---

## 6. PHƯƠNG ÁN BẢO MẬT TOÀN DIỆN (SECURITY ARCHITECTURE)

| Mảng bảo vệ | Biện pháp kỹ thuật bắt buộc |
| :--- | :--- |
| **1. Thông tin cá nhân (PII)** | API công khai (`/api/rooms`, `/api/reviews`, `/api/calendar/rooms/:id`) tuyệt đối **không** trả `email`, `phone`, `guest_name`; phần đánh giá chỉ hiện tên viết tắt/tên hiển thị rút gọn. Mọi API `/api/bookings/:code` và `/api/payments/booking/:code` bắt buộc kiểm tra `booking.user_id === req.user.id` (chống IDOR). |
| **2. Mật khẩu & Tài khoản** | Băm bằng `Argon2id` (hoặc `bcrypt` rounds $\ge 12$), không bao giờ trả `password_hash` trong JSON. Rate-limit `/api/auth/login` (tối đa 5 lần/15 phút/IP+email) + khóa tạm `locked_until`. Access Token (`15m`) + Refresh Token (`HttpOnly, Secure, SameSite=Lax`). |
| **3. API & Database** | Toàn bộ truy vấn dùng Prepared Statements (`mysql2` placeholders `?`) chống SQL Injection. Dùng `zod`/`joi` validate mọi input; dùng `helmet` (CSP, HSTS, X-Frame-Options), CORS whitelist đúng domain FE, và bảo vệ CSRF (`SameSite` cookie + CSRF token header cho các route ghi dùng cookie). User MySQL của app chỉ cấp quyền CRUD cần thiết trên đúng database dự án. |
| **4. Quyền truy cập ADMIN** | Mọi route `/api/admin/*`, `/api/reports/*`, `/api/calendar/admin*` đều đi qua cặp middleware `authenticateJWT` $\rightarrow$ `requireRole('ADMIN')`. Không bao giờ tin trường `role` gửi từ body Frontend. |
| **5. Dữ liệu Thanh toán** | Không thu thập/lưu số thẻ ngân hàng hay CVV. Toàn bộ secret VNPay (`vnp_HashSecret`, `vnp_TmnCode`), `JWT_SECRET`, `DB_PASS`, `SMTP_PASS` chỉ đặt trong `.env` (kèm `.env.example` mẫu rỗng). Webhook VNPay phải xác thực chữ ký `HMAC-SHA512`, đối chiếu `vnp_Amount === booking.total_amount * 100` và kiểm tra idempotent trước khi ghi nhận `SUCCESS`. |
| **6. Hình ảnh & Upload** | Chỉ `ADMIN` được upload ảnh. Kiểm tra phần mở rộng + **magic bytes** file ảnh (`image/jpeg`, `image/png`, `image/webp`), giới hạn dung lượng $\le 5\text{MB}$, dùng `multer` memoryStorage đẩy thẳng lên Cloudinary (không thực thi file trên server). |
| **7. Nhật ký, Logging & Backup** | Hai lớp log: `booking_status_logs` (bất biến trong MySQL cho mọi chuyển đổi booking/payment) và file/JSON log (`winston`/`pino` tách `app.log`, `error.log`, `security.log`, ẩn toàn bộ `password`, `token`, `secret`). Thiết lập kịch bản sao lưu `mysqldump` định kỳ kèm tài liệu phục hồi (Backup & Recovery). |

---

## 7. THIẾT KẾ FRONTEND & CẤU TRÚC THƯ MỤC DỰ ÁN

### 7.1. Sơ đồ Trang & Luồng Điều hướng (13 Màn hình — Phong cách Luxury Minimalist)
* **Bảng màu chuẩn:** Cream (`#FAF7F2`), Beige (`#EFE9DF`), Deep Brown (`#2C1E16`), Champagne Gold (`#C8A45D`), chữ tối rõ nét (`#1E1612`); đầy đủ `LoadingState`, `EmptyState`, `Toast Success/Error` và `ConfirmModal` trước khi hủy/xóa.
* **Thông báo Ảnh minh họa bắt buộc:** Hiển thị rõ dòng *"Hình ảnh phòng chỉ mang tính chất minh họa. Hình ảnh thực tế có thể khác."* trên mọi card phòng, gallery chi tiết phòng và trang xác nhận khi `is_illustrative = true`.

```text
[Public & Customer Routes]
 ├── / ............................ Trang chủ (Hero, SearchBar, Phòng nổi bật, Tiện ích, Reviews thật, Liên hệ)
 ├── /rooms ....................... Danh sách phòng + 5 Bộ lọc + Notice ảnh minh họa
 ├── /rooms/:id ................... Chi tiết phòng (Gallery, Lịch khả dụng, Chính sách, Nút đặt phòng)
 ├── /policies .................... Chính sách đặt phòng, hủy phòng & hoàn tiền công khai
 ├── /login & /register ........... Đăng nhập & Đăng ký (Validate + thông báo khóa tạm thời)
 ├── /booking *(Protected)* ....... Quy trình đặt phòng (Bảng giá Backend + Policy Checkbox + VNPay/Pay@Hotel)
 ├── /payment/:code *(Protected)* . Đếm ngược 15p giữ chỗ / Chuyển hướng VNPay / Chờ đối soát
 ├── /payment/vnpay-return ........ Hiển thị kết quả đã đối soát từ Backend API (không tự xác nhận)
 ├── /account/profile *(Protected)* Quản lý thông tin cá nhân & Đổi mật khẩu
 ├── /account/bookings *(Protected)*Lịch sử đơn (Tab trạng thái, Hủy đơn có ConfirmModal, Đánh giá)
 └── /account/calendar *(Protected)*Lịch đặt phòng cá nhân (FullCalendar hiển thị kỳ lưu trú)

[Admin Routes — Guard: ProtectedRoute(role='ADMIN')]
 └── /admin
      ├── /admin/dashboard ........ Dashboard thống kê (11 KPIs + 4 Biểu đồ dữ liệu thật)
      ├── /admin/calendar ......... Lịch đặt phòng tổng thể (Timeline Phòng × Ngày, 5 màu, Filter, Block)
      ├── /admin/rooms ............ Quản lý loại phòng, ~30 phòng P101.. & Quản lý thay đổi ảnh minh họa
      ├── /admin/bookings ......... Quản lý đặt phòng (Xác nhận, Từ chối, Hủy, Check-in, Check-out, Đổi phòng)
      ├── /admin/customers ........ Quản lý khách hàng & lịch sử đặt/giao dịch
      └── /admin/payments ......... Quản lý thanh toán (Ghi nhận Pay@Hotel, Failed, Hoàn tiền, Đối soát)
```

### 7.2. Cấu trúc Thư mục Dự án (Project Structure)

```text
c:\it\
├── README.md
├── AGENTS.md
├── PROJECT REQUIREMENTS.pdf
├── database/
│   ├── schema.sql                         # DDL 10 bảng MySQL 8 (InnoDB)
│   ├── seed.sql                           # Seed loại phòng, ~30 phòng P101-P310, ảnh minh họa, admin
│   └── backup_restore.md                  # Hướng dẫn backup/restore mysqldump
├── backend/
│   ├── .env.example
│   ├── package.json
│   └── src/
│       ├── app.js                         # Express setup, security middlewares, routes
│       ├── server.js                      # Server bootstrap & cron jobs
│       ├── config/                        # db.js, env.js, logger.js, mailer.js, cloudinary.js
│       ├── middlewares/                   # auth, role, csrf, rateLimit, validate, upload, errorHandler
│       ├── modules/
│       │   ├── auth/                      # auth.routes, controller, service, validator
│       │   ├── users/                     # user profile & password
│       │   ├── rooms/                     # roomTypes, rooms, roomImages, policies
│       │   ├── bookings/                  # bookingEngine (FOR UPDATE), pricing, cancel
│       │   ├── calendar/                  # roomCalendar, myCalendar, adminTimeline, roomBlocks
│       │   ├── payments/                  # vnpayService (HMAC), ipnHandler, payAtHotel, refund
│       │   ├── admin/                     # bookingsAdmin, customersAdmin
│       │   ├── reports/                   # dashboard KPIs & 4 charts queries
│       │   ├── reviews/                   # verified stay reviews
│       │   └── notifications/             # 7 SMTP email templates & async sender
│       ├── jobs/                          # expireBookings.job.js, checkinReminder.job.js
│       └── tests/                         # 15 integration test cases (Section 13)
└── frontend/
    ├── .env.example
    ├── package.json
    ├── tailwind.config.js                 # Theme Cream / Beige / Deep Brown / Champagne Gold
    └── src/
        ├── api/                           # axiosClient.js + 8 API service files
        ├── context/                       # AuthContext.jsx, ToastContext.jsx
        ├── routes/                        # AppRouter.jsx, ProtectedRoute.jsx
        ├── components/
        │   ├── common/                    # Navbar, Footer, IllustrativeNotice, ConfirmModal, States
        │   ├── customer/                  # SearchBar, RoomCard, PriceBreakdown, MyBookingCalendar
        │   └── admin/                     # AdminLayout, KpiGrid, DashboardCharts, TimelineCalendar, ImageManager
        ├── pages/                         # public/, auth/, customer/, admin/ (13+ trang đầy đủ)
        └── utils/                         # currency.js, date.js, statusMaps.js
```

---

## 8. LỘ TRÌNH TRIỂN KHAI THEO 8 GIAI ĐOẠN (STAGE-GATE ROADMAP)

| Giai đoạn | Nội dung triển khai | Kiểm tra nghiệm thu trước khi chuyển giai đoạn |
| :---: | :--- | :--- |
| **GĐ 1** | Viết `database/schema.sql` (10 bảng) & `database/seed.sql` (~30 phòng `P101..P310`, loại phòng, bộ ảnh minh họa theo từng loại phòng). | Chạy SQL sạch trên MySQL 8, kiểm tra đủ PK, FK, Unique, Index và dữ liệu seed. |
| **GĐ 2** | Khung Backend Express module hóa, `.env.example`, DB pool, Logger, `Argon2/bcrypt`, JWT + Refresh cookie + CSRF, Rate Limit, RBAC & User API. | Test bằng Postman/Integration test: Register, Login, Lockout, RBAC 401/403, Profile. |
| **GĐ 3** | API & Service Quản lý phòng (`room_types`, `rooms`, `room_images` Upload/Swap, `MAINTENANCE`/`DISCONTINUED`, chặn xóa cứng có lịch sử). | Test tạo/sửa/bảo trì/thay ảnh phòng và lọc 5 tiêu chí trả dữ liệu thật từ DB. |
| **GĐ 4** | **Lõi Booking Engine & Anti-Double-Booking:** Transaction + `SELECT ... FOR UPDATE`, tính giá Backend, hủy đơn, `booking_status_logs`, Job hết hạn giữ chỗ. | **Stress test đồng thời:** 2 request đặt `P101` cùng lúc $\rightarrow$ đúng 1 thành công, 1 trả `409 Conflict`. |
| **GĐ 5** | Frontend Customer (React + Tailwind Luxury theme, 13 trang phần khách, thông báo ảnh minh họa, FullCalendar lịch cá nhân, bóc tách giá & chính sách). | Duyệt luồng End-to-End từ Tìm kiếm $\rightarrow$ Đặt phòng $\rightarrow$ My Bookings $\rightarrow$ Hủy đơn kết nối API thật. |
| **GĐ 6** | Frontend & API Admin Dashboard (11 KPI + 4 Biểu đồ thật) + Master Timeline Booking Calendar (5 màu, lọc tầng/loại/trạng thái, `room_blocks`, Check-in/out). | Tạo booking mới bên khách $\rightarrow$ tự cập nhật ngay trên Calendar & Dashboard Admin; chặn Admin tạo lịch trùng. |
| **GĐ 7** | Tích hợp **VNPay Sandbox** (ký/xác thực `HMAC-SHA512`, webhook idempotent), **Pay at Hotel**, Hoàn tiền và **7 Email SMTP** thông báo tự động. | Test thanh toán thành công, thất bại, webhook gửi lặp lại (idempotent) và gửi mail thật qua SMTP test/Sandbox. |
| **GĐ 8** | Chạy đủ **15 kịch bản kiểm thử bắt buộc** (Mục 13), rà soát bảo mật (IDOR, XSS, SQLi, secrets), viết `README.md`, `backup_restore.md` & cấu hình deploy HTTPS. | Pass 15/15 Test Cases, 0 lỗi bảo mật nghiêm trọng, có `README.md` + SQL + `.env.example` đầy đủ. |

---

## 9. CÁC GIẢ ĐỊNH & CÂU HỎI CẦN BẠN XÁC NHẬN TRƯỚC KHI CODE

1. **Thời gian giữ chỗ thanh toán VNPay (`hold_expires_at`):** Đề xuất mặc định **15 phút** kể từ lúc tạo đơn `PENDING_PAYMENT` (nếu quá 15 phút chưa nhận webhook thành công sẽ tự động chuyển `EXPIRED` và nhả phòng). Bạn có muốn giữ mức 15 phút này không?
2. **Trạng thái khi chọn `PAY_AT_HOTEL`:** Đề xuất khi khách đặt thanh toán tại khách sạn, đơn ở trạng thái **`PENDING_CONFIRMATION`** (vẫn giữ phòng chống đặt trùng ngay lập tức, sau đó Admin bấm Xác nhận $\rightarrow$ `CONFIRMED`), hay bạn muốn tự động `CONFIRMED` luôn?
3. **Quy tắc hoàn tiền khi khách hủy đơn (`CANCELLED`):** Đề xuất công khai mặc định: hủy trước ngày Check-in **$\ge 48$ giờ** được hủy miễn phí (hoàn 100% $\rightarrow$ `REFUNDED` nếu đã trả VNPay); từ **$24$–$48$ giờ** hoàn 50% (`PARTIALLY_REFUNDED`); dưới **$24$ giờ** không hoàn tiền. Bạn đồng ý quy tắc này chứ?
4. **Thư viện Lịch tổng thể Admin (`Booking Calendar`):** Vì plugin `@fullcalendar/resource-timeline` (dạng trục phòng dọc × ngày ngang) thuộc bản thương mại trả phí của FullCalendar, đề xuất dùng **`@fullcalendar/react` (bản miễn phí)** cho *Lịch cá nhân khách hàng* & *xem lịch tháng*, còn bảng **Timeline 30 phòng × Ngày (5 màu)** của Admin dùng component **Timeline Grid chuyên biệt** đồng bộ trực tiếp MySQL (không dính lỗi bản quyền, tùy biến đẹp theo theme Luxury). Bạn thống nhất phương án này không?
5. **Môi trường Database & Chạy thử trên máy của bạn:** Bạn đã cài sẵn **MySQL 8** và **Node.js** trên máy Windows hiện tại chưa, hay muốn tôi kèm thêm tệp `docker-compose.yml` cho MySQL 8 để dễ khởi chạy ở Giai đoạn 1?

*(Ngay khi bạn xác nhận 5 điểm trên, tôi sẽ bắt đầu **Giai đoạn 1: Tạo `database/schema.sql` và `database/seed.sql`** theo đúng đặc tả này!)*
