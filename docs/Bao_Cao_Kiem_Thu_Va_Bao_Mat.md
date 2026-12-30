# Báo Cáo Kiểm Tra Bảo Mật & Kiểm Thử Hệ Thống — Aurora Grand Hotel

> **Lưu ý nguyên tắc đánh giá:** Báo cáo ghi nhận trung thực các hạng mục đã rà soát mã nguồn và kiểm tra biên dịch/quét bảo mật trực tiếp; các bài test tích hợp HTTP + MySQL mới cập nhật (16 bước trong `concurrencyAndApiTest.ts`) và kiểm thử giao diện trực tiếp trên trình duyệt cần được chạy thực tế trên máy có MySQL 8 đang hoạt động trước khi nghiệm thu cuối cùng. Không hệ thống nào an toàn tuyệt đối; cần duy trì rà soát định kỳ và bảo vệ môi trường triển khai.

---

## 1. Hạng mục đã kiểm tra (Code Audit & Static Checks)

| Nhóm | Hạng mục đã rà soát | Trạng thái mã nguồn |
| --- | --- | --- |
| **Tài khoản & Phân quyền** | `bcrypt` hash (12 rounds), JWT `accessToken` (memory) + `httpOnly` `refreshToken`, khóa sau 5 lần sai, RBAC `CUSTOMER`/`ADMIN`, IDOR, chặn tự nâng quyền | Đã rà soát (`auth.service.ts`, `auth.middleware.ts`, `admin.service.ts`) |
| **Bảo mật dữ liệu & HTTP** | Prisma ORM + tham số hóa `Prisma.sql`, không dùng `$queryRawUnsafe`, React escape XSS, `helmet`, `cors` strict origin, `express-rate-limit`, Zod input validation, `.gitignore` bảo vệ `.env` | Đã quét (`0` match `queryRawUnsafe`, `dangerouslySetInnerHTML`, hardcoded secret) |
| **Bảo vệ PII khách hàng** | Không trả `passwordHash`, không lưu thẻ/CVV, ẩn danh đánh giá công khai (`M. A. Nguyễn`), lịch công khai chỉ trả khoảng ngày bận, `Audit Log` ghi nhận thao tác | Đã rà soát (`user.repository.ts`, `calendar.service.ts`, `room.service.ts`) |
| **Nghiệp vụ Đặt phòng** | Quy tắc nửa khoảng `[check-in, check-out)`, `withTransaction` + `SELECT ... FOR UPDATE`, tính giá tại Backend, hủy theo chính sách, hết hạn giữ chỗ `EXPIRED` | Đã rà soát (`booking.service.ts`, `bookingLock.repository.ts`, `expireBookings.job.ts`) |
| **Thanh toán** | VNPay HMAC-SHA512 IPN idempotent, chống tự confirm từ browser URL, Sandbox Adapter tách biệt cho dev, `PAY_AT_HOTEL` & hoàn tiền Admin có log | Đã rà soát (`payment.service.ts`, `admin.service.ts`) |
| **Biên dịch & Build** | TypeScript Backend (`tsc --noEmit`), TypeScript Frontend (`tsc --noEmit`), Vite production build (`dist/`) | Đã chạy thực tế & thoát mã `0` |

---

## 2. Lỗi phát hiện & Lỗi đã sửa trong đợt kiểm tra (Phân loại mức độ)

### High
1. **`authenticate` middleware chưa kiểm tra `tokenType === 'access'` và trạng thái khóa tài khoản trong DB (`backend/src/middlewares/auth.middleware.ts`)**
   - *Rủi ro:* Nếu tài khoản bị Admin khóa (`isActive: false`) khi đang còn hạn `accessToken`, hoặc cấu hình nhầm `JWT_SECRET` trùng `JWT_REFRESH_SECRET`, token cũ vẫn có thể gọi API trước khi hết hạn.
   - *Đã sửa:* Bắt buộc `decoded.tokenType === 'access'` và truy vấn `prisma.user.findUnique` kiểm tra `isActive === true`, đồng thời lấy `role` trực tiếp từ DB.
2. **Thiếu kiểm tra Origin/Referer (CSRF defense-in-depth) trên endpoint cookie `/api/auth/refresh` & `/api/auth/logout` (`backend/src/controllers/auth.controller.ts`)**
   - *Rủi ro:* Endpoint dùng `httpOnly` cookie cần lớp kiểm tra Origin bổ sung ngoài `sameSite: 'lax'`.
   - *Đã sửa:* Bổ sung `assertSameOriginIfBrowser(req)` đối chiếu `Origin`/`Referer` với `env.FRONTEND_URL`.

### Medium
3. **Logger redact không khớp các key camelCase như `accessToken`, `refreshToken`, `passwordHash` và ghi full query URL (`backend/src/config/logger.ts`, `backend/src/middlewares/requestLogger.ts`)**
   - *Rủi ro:* `SENSITIVE_KEYS.has(key.toLowerCase())` không khớp với `'accessToken'`/`'refreshToken'` do chứa chữ hoa; `req.originalUrl` ghi cả tham số query nhạy cảm (như `vnp_SecureHash`) vào log HTTP.
   - *Đã sửa:* Chuẩn hóa toàn bộ `SENSITIVE_KEYS` về chữ thường và bổ sung `passwordhash`, `currentpassword`, `newpassword`, `vnp_securehash`, `vnp_hash_secret`, `cloudinary_api_secret`, `smtp_pass`, `imagebase64`; đổi `requestLogger` sang ghi `req.path`.
4. **Lộ `guestPhone` trong payload JSON của `GET /api/calendar/admin` (`backend/src/services/calendar.service.ts`)**
   - *Rủi ro:* Lịch phòng không cần hiển thị số điện thoại cá nhân trên dữ liệu timeline.
   - *Đã sửa:* Gỡ trường `guestPhone` khỏi `select` và response của `getAdminMasterCalendar`.
5. **Race condition khi khách bấm Hủy đơn đồng thời nhiều lần (`backend/src/services/booking.service.ts`)**
   - *Rủi ro:* Hai yêu cầu `cancelMyBooking` gửi song song có thể cùng đọc trạng thái cũ trước khi cập nhật hoàn tiền.
   - *Đã sửa:* Bổ sung khóa bản ghi booking (`SELECT id FROM bookings WHERE booking_code = ... FOR UPDATE`) trong transaction của `cancelMyBooking`.

### Low
6. **Mapping dữ liệu phân trang Frontend-Backend chưa khớp trên danh sách (`bookingService.ts`, `adminService.ts`)**
   - *Đã sửa ở Prompt 07:* Chuẩn hóa trả `{ items: res.data.data, meta: res.data.meta }`.

---

## 3. Kết quả kiểm tra đã thực thi thực tế trong phiên

- **Quét mã nguồn SQLi / XSS (`Select-String` `queryRawUnsafe|executeRawUnsafe|dangerouslySetInnerHTML|eval\(|innerHTML`):** `0` kết quả khớp.
- **Quét secret trong mã nguồn (`Select-String`):** `0` mật khẩu/khóa thật bị hardcode.
- **Kiểm tra `passwordHash` (`Select-String`):** chỉ xuất hiện trong `user.repository.ts` và `auth.service.ts`, không rò rỉ ra controller/API.
- **Backend TypeScript (`.\backend\node_modules\.bin\tsc.cmd -p .\backend\tsconfig.json --noEmit`):** mã thoát `0` (không có lỗi).
- **Frontend TypeScript (`.\frontend\node_modules\.bin\tsc.cmd -p .\frontend\tsconfig.json --noEmit`):** mã thoát `0` (không có lỗi).
- **Frontend Production Build (`vite build`):** mã thoát `0`, `1689 modules transformed`, xuất `dist/index.html`, `dist/assets/index-5CzgXBji.css`, `dist/assets/index-BlF-GK3e.js` trong `12.77s`.

---

## 4. Hạng mục cần chạy xác nhận thực tế (Chưa kết luận nghiệm thu nếu chưa chạy)

1. **Bộ kiểm thử tự động 16 bước (`backend/src/tests/concurrencyAndApiTest.ts`):**
   - Bao gồm các bước mới bổ sung (14–16): chống khách tự nâng quyền/khóa tài khoản (`403`), xác nhận không lộ `passwordHash` và `guestPhone` trên calendar, hoàn tiền một phần (`PARTIALLY_REFUNDED`), và kiểm tra thông lượng 10 request `GET /api/rooms` đồng thời.
   - **Lệnh cần chạy tại `c:\it\backend`:** khởi động `npm run dev` (Terminal 1) rồi chạy `npm run test:backend` (Terminal 2).
2. **Kiểm thử giao diện trực quan (Desktop / Tablet / Mobile):**
   - Kiểm tra responsive trên trình duyệt (375px, 768px, 1280px), kiểm tra ảnh minh họa + thông báo bắt buộc, các luồng đặt phòng, VNPay Sandbox và Admin Dashboard.

---

## 5. Rủi ro còn tồn tại & Các bước bắt buộc trước khi đưa lên Production

- **Rủi ro cấu hình thực tế:**
  - Chưa có tài khoản merchant VNPay Sandbox/Production thật trong `.env` (hiện đang chạy qua Sandbox Adapter dành riêng cho dev).
  - Chưa cấu hình SMTP/Cloudinary thật trong `.env` nên email chỉ ghi log hoặc rơi về fallback cục bộ khi chưa có dịch vụ ngoài.
  - Môi trường chạy local dùng HTTP; khi deploy Production **bắt buộc dùng HTTPS** (reverse proxy Nginx/Cloudflare) để bảo vệ cookie `secure: true` và token.
- **Checklist trước khi Deploy Production:**
  1. Thiết lập `NODE_ENV=production`, tạo `JWT_SECRET` và `JWT_REFRESH_SECRET` mạnh, khác nhau (tối thiểu 32–64 ký tự ngẫu nhiên).
  2. Điền thông tin merchant thật `VNPAY_TMN_CODE`, `VNPAY_HASH_SECRET`, `VNPAY_URL`, `VNPAY_RETURN_URL` (HTTPS) và kiểm tra Sandbox Adapter đã bị khóa (`403`).
  3. Đổi toàn bộ mật khẩu tài khoản Admin mặc định, **tuyệt đối không chạy `prisma:seed --reset` trên Production**.
  4. Cấu hình `mysqldump` sao lưu định kỳ tự động hàng ngày + kiểm thử khôi phục bản sao lưu.
  5. Bật HTTPS, cấu hình `FRONTEND_URL` đúng domain thật, và kiểm tra `GET /api/health`.
