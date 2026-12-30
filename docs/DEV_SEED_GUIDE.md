# TÀI LIỆU DỮ LIỆU MẪU MÔI TRƯỜNG DEVELOPMENT (PRISMA SEED)

Tài liệu này mô tả dữ liệu mẫu được tạo tự động qua **Prisma Seed** ([backend/prisma/seed.ts](file:///c:/it/backend/prisma/seed.ts)) cho hệ thống **Aurora Grand Hotel** trong môi trường `NODE_ENV=development`.

> [!CAUTION]
> **CẢNH BÁO PRODUCTION:** Toàn bộ tài khoản, đơn đặt phòng (`AUR-DEV-001`–`007`) và giao dịch (`SIM-DEV-TXN-001`–`007`) dưới đây **CHỈ DÙNG CHO MÔI TRƯỜNG DEVELOPMENT/TEST**.  
> - `prisma/seed.ts` tự động **từ chối chạy** nếu `NODE_ENV=production`.  
> - Tùy chọn `--reset` (`npm run prisma:seed:reset`) chỉ được phép chạy khi `NODE_ENV=development` hoặc `test`.  
> - Tuyệt đối **không** dùng mật khẩu mặc định hoặc tài khoản mẫu này trên Production.

---

## 1. Thông tin Khách sạn Tự thiết kế ([hotelInfo.ts](file:///c:/it/backend/src/config/hotelInfo.ts))
* **Tên khách sạn:** Aurora Grand Hotel (*Minimalist Luxury Sanctuary*)
* **Địa chỉ giả lập:** Số 1 Trịnh Văn Bô, Xuân Phương, Hà Nội
* **Liên hệ giả lập:** `1900 8888 (Demo)` | `contact@auroragrand.test`
* **Quy mô:** 30 phòng vật lý (`P101–P110`, `P201–P210`, `P301–P310`) thuộc 4 hạng phòng:
  1. `Standard` (`1.200.000 VNĐ/đêm` — 10 phòng `P101–P110`)
  2. `Superior` (`1.650.000 VNĐ/đêm` — 8 phòng `P201–P208`)
  3. `Deluxe` (`2.300.000 VNĐ/đêm` — 8 phòng `P209–P210`, `P301–P306`)
  4. `Suite` (`4.200.000–5.500.000 VNĐ/đêm` — 4 phòng `P307–P310`)
* **Hình ảnh phòng (`room_images`):** Đều gắn `isIllustrative = true`, kèm thông báo bắt buộc *"Hình ảnh phòng chỉ mang tính chất minh họa. Hình ảnh thực tế có thể khác."*

---

## 2. Tài khoản Kiểm thử (Development Only)

Mật khẩu đọc từ `SEED_ADMIN_PASSWORD` / `SEED_CUSTOMER_PASSWORD` trong `backend/.env` và được băm bằng `bcrypt` trước khi upsert vào bảng `users` qua Prisma Client:

| Vai trò (`role`) | Email đăng nhập | Mật khẩu Dev mặc định | Mục đích kiểm thử |
| :---: | :--- | :--- | :--- |
| **`ADMIN`** | `admin@auroragrand.test` | `AdminDev@2026!` | Admin Dashboard, quản lý phòng/ảnh, duyệt đơn, Check-in/Check-out, Booking Calendar |
| **`CUSTOMER`** | `minhanh.sample@example.test` | `CustomerDev@2026!` | Có đơn mẫu `CHECKED_OUT` (có review), `PENDING_CONFIRMATION`, `EXPIRED` |
| **`CUSTOMER`** | `quocbao.sample@example.test` | `CustomerDev@2026!` | Có đơn mẫu `CHECKED_IN`, `PENDING_PAYMENT` |
| **`CUSTOMER`** | `thaonhi.sample@example.test` | `CustomerDev@2026!` | Có đơn mẫu `CONFIRMED`, `CANCELLED` (hoàn tiền mô phỏng) |

---

## 3. Dữ liệu Đặt phòng & Thanh toán Mô phỏng

* **7 đơn đặt phòng mẫu** (`AUR-DEV-001` đến `AUR-DEV-007`) đặt trên 7 phòng riêng biệt (không chồng lấn lịch) phủ trọn **7 trạng thái Booking** và các trạng thái Payment tương ứng.
* **1 lịch khóa bảo trì mẫu** trên phòng `P110` (`[DEV_SEED] Bảo trì hệ thống điều hòa định kỳ`).
* **Phân biệt giao dịch mô phỏng vs giao dịch thật:** Mọi bản ghi thanh toán mẫu đều gắn `transactionRef = SIM-DEV-TXN-...`, `note` bắt đầu bằng `[SIMULATED_DEV]`, và `callbackPayload` chứa `{"simulated": true, "environment": "development"}`.

---

## 4. Lệnh Chạy Prisma Migrate & Prisma Seed

```powershell
cd c:\it\backend

# 1. Sinh Prisma Client sau khi sửa schema.prisma
npm run prisma:generate

# 2. Áp dụng migration vào MySQL 8
npm run prisma:migrate:deploy

# 3. Chạy Prisma Seed (idempotent — chạy nhiều lần không trùng lặp)
npm run prisma:seed

# 4. Xóa & tạo lại dữ liệu mẫu sạch (CHỈ dùng ở Development/Test)
npm run prisma:seed:reset
```
