# Tài Liệu Triển Khai, Vận Hành & Bàn Giao — Aurora Grand Hotel

Tài liệu hướng dẫn quy trình chuẩn bị, triển khai lên môi trường Production, thiết lập tên miền + HTTPS, kích hoạt cổng thanh toán, sao lưu/khôi phục dữ liệu và xử lý sự cố cho hệ thống **Hotel Booking & Management System (Aurora Grand Hotel)**.

---

## 1. Phân tách môi trường (Development / Testing / Production)

| Môi trường | `NODE_ENV` | Cơ sở dữ liệu | Secret & Khóa | Cổng thanh toán |
| --- | --- | --- | --- | --- |
| **Development** | `development` | `hotel_booking_db` cục bộ | Khóa dev trong `backend/.env` | VNPay Sandbox hoặc Sandbox Adapter (chưa thanh toán thật) |
| **Testing** | `test` | DB kiểm thử tách biệt | Khóa test tạm thời | `concurrencyAndApiTest.ts` (tự dọn dữ liệu test) |
| **Production** | `production` | MySQL 8 Production (không lộ port `3306` ra Internet) | Secret ngẫu nhiên >= 32–64 ký tự (`JWT_SECRET !== JWT_REFRESH_SECRET`) | Bắt buộc merchant VNPay thật (`Sandbox Adapter` bị khóa `403`) |

> **Tuyệt đối:** Không sử dụng mật khẩu, JWT secret, tài khoản seed hoặc dữ liệu mẫu của môi trường Development cho Production.

---

## 2. Thiết lập MySQL 8 Production (Quyền tối thiểu, Không dùng `root`)

Trên máy chủ MySQL Production, chỉ mở lắng nghe nội bộ (`bind-address = 127.0.0.1` hoặc private VPC IP) và tạo 2 tài khoản tách biệt:

```sql
CREATE DATABASE IF NOT EXISTS hotel_booking_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

-- 1. Tài khoản vận hành ứng dụng hàng ngày (CRUD tối thiểu, không DROP/ALTER)
CREATE USER 'hotel_app_prod'@'127.0.0.1' IDENTIFIED BY 'THAY_BANG_MAT_KHAU_MANH_NGHIEP_VU';
GRANT SELECT, INSERT, UPDATE, DELETE ON hotel_booking_db.* TO 'hotel_app_prod'@'127.0.0.1';

-- 2. Tài khoản chạy Prisma Migrate Deploy khi phát hành phiên bản mới (chỉ dùng lúc bảo trì/deploy)
CREATE USER 'hotel_migrator'@'127.0.0.1' IDENTIFIED BY 'THAY_BANG_MAT_KHAU_MANH_MIGRATE';
GRANT SELECT, INSERT, UPDATE, DELETE, CREATE, ALTER, INDEX, REFERENCES, DROP
  ON hotel_booking_db.* TO 'hotel_migrator'@'127.0.0.1';

FLUSH PRIVILEGES;
```

### Áp dụng Prisma Migration Production (Không reset dữ liệu)
```bash
cd backend
npm ci --omit=dev
npx prisma generate
# Dùng tài khoản có quyền DDL (hotel_migrator) cho bước migrate deploy:
DATABASE_URL="mysql://hotel_migrator:...@127.0.0.1:3306/hotel_booking_db" npx prisma migrate deploy
```
- **Không bao giờ chạy** `npx prisma migrate reset` hoặc `npm run prisma:seed:reset` trên Production.

---

## 3. Tạo tài khoản ADMIN Production an toàn

Thay vì dùng `prisma:seed` (bị chặn khi `NODE_ENV=production`), sử dụng script [createAdmin.ts](file:///c:/it/backend/src/scripts/createAdmin.ts):

```bash
cd backend
ADMIN_EMAIL="admin@your-hotel-domain.com" \
ADMIN_FULL_NAME="Quan Tri Vien Khach San" \
ADMIN_PASSWORD="MatKhauAdminManhItNhat12KyTu!" \
npm run admin:create
```
*(Nếu chạy bản đã build: `node dist/scripts/createAdmin.js`)*

---

## 4. Build & Triển khai Backend (`Node.js + Express + Prisma`)

1. Sao chép mẫu biến môi trường từ [backend/.env.production.example](file:///c:/it/backend/.env.production.example) sang `backend/.env` và điền đầy đủ:
   - `NODE_ENV=production`
   - `FRONTEND_URL=https://your-hotel-domain.com`
   - `DATABASE_URL` sử dụng `hotel_app_prod` (quyền tối thiểu)
   - `JWT_SECRET` và `JWT_REFRESH_SECRET`: 2 chuỗi ngẫu nhiên khác nhau (tạo bằng `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`)
2. Build TypeScript ra `backend/dist/`:
   ```bash
   cd backend
   npm ci
   npm run prisma:generate
   npm run build
   ```
3. Khởi chạy ổn định & tự phục hồi sau khi máy chủ khởi động lại bằng PM2 ([docs/ecosystem.config.cjs](file:///c:/it/docs/ecosystem.config.cjs)):
   ```bash
   npm install -g pm2
   pm2 start docs/ecosystem.config.cjs
   pm2 save
   pm2 startup
   ```
4. Kiểm tra kết nối Backend + MySQL nội bộ:
   ```bash
   curl http://127.0.0.1:5000/api/health
   ```

---

## 5. Build & Triển khai Frontend (`React + Vite + Tailwind`)

1. Tạo `frontend/.env.production` từ [frontend/.env.production.example](file:///c:/it/frontend/.env.production.example):
   ```env
   VITE_API_BASE_URL=https://your-hotel-domain.com/api
   ```
2. Build tĩnh ra `frontend/dist/`:
   ```bash
   cd frontend
   npm ci
   npm run typecheck
   npm run build
   ```
3. Đảm bảo toàn bộ đường dẫn SPA (`try_files $uri $uri/ /index.html`), `/api/` và `/uploads/` được cấu hình qua Nginx ([docs/nginx.hotel.conf](file:///c:/it/docs/nginx.hotel.conf)).

---

## 6. Tên miền, DNS, Chứng chỉ SSL/TLS & Bảo mật mạng

1. **Cấu hình DNS:** Trỏ bản ghi `A` (domain gốc `@` và `www`) về IP Public của máy chủ (hoặc sử dụng Proxy/CDN có bật SSL Full Strict).
2. **Firewall máy chủ:** Chỉ mở port `80` (redirect sang HTTPS), `443` (HTTPS) và SSH giới hạn IP quản trị. **Đóng hoàn toàn port `3306` (MySQL) và `5000` (Express)** ra Internet công cộng.
3. **Cài đặt SSL/TLS miễn phí với Let's Encrypt (Certbot):**
   ```bash
   sudo cp docs/nginx.hotel.conf /etc/nginx/sites-available/aurora-hotel
   sudo ln -s /etc/nginx/sites-available/aurora-hotel /etc/nginx/sites-enabled/
   sudo nginx -t && sudo systemctl reload nginx
   sudo certbot --nginx -d your-hotel-domain.com -d www.your-hotel-domain.com
   ```
4. **Kiểm tra HTTPS & Redirect:**
   - Truy cập `http://your-hotel-domain.com` phải chuyển hướng HTTP `301` sang `https://your-hotel-domain.com`.
   - Kiểm tra chứng chỉ SSL hợp lệ trên trình duyệt và xác nhận `GET https://your-hotel-domain.com/api/health` trả về `database.status: "CONNECTED"`.

---

## 7. Cấu hình Thanh toán trực tuyến (VNPay)

- **Khi chưa có tài khoản Merchant thật:**
  - Để trống `VNPAY_TMN_CODE` / `VNPAY_HASH_SECRET` trên môi trường Development/Staging để chạy **Sandbox Simulator** (có cảnh báo rõ chưa thể thanh toán tiền thật).
  - Trên môi trường `NODE_ENV=production`, Sandbox Simulator tự động bị khóa (`403/503`) để tránh giả lập giao dịch thành công.
- **Khi kích hoạt VNPay thật (Production):**
  1. Điền `VNPAY_TMN_CODE`, `VNPAY_HASH_SECRET` chính thức của merchant.
  2. Đặt `VNPAY_URL=https://pay.vnpay.vn/vpcpay.html` và `VNPAY_RETURN_URL=https://your-hotel-domain.com/payment/vnpay-return`.
  3. Khai báo **IPN Webhook URL** với VNPay trỏ về `https://your-hotel-domain.com/api/payments/vnpay/ipn`.
  4. Kiểm thử 1 giao dịch thật giá trị nhỏ và xác minh log IPN `RspCode: "00"`, chữ ký HMAC-SHA512 hợp lệ và cập nhật trạng thái đơn chính xác.

---

## 8. Sao lưu (Backup), Khôi phục (Restore) & Giám sát

### Backup tự động hàng ngày
- **Linux/Ubuntu:** dùng [database/backup-mysql.sh](file:///c:/it/database/backup-mysql.sh) với `~/.my.cnf` (`chmod 600`) và cron `0 2 * * *` (giữ 14 ngày gần nhất).
- **Windows Server:** dùng [database/backup-mysql.ps1](file:///c:/it/database/backup-mysql.ps1) qua Task Scheduler lúc 02:00 sáng.

### Quy trình khôi phục dữ liệu (Restore)
```bash
# 1. Tạm dừng Backend để tránh ghi xung đột khi khôi phục
pm2 stop aurora-hotel-backend

# 2. Giải nén (nếu file .sql.gz) và khôi phục vào database
gunzip -c /var/backups/hotel_booking_db/hotel_booking_db_YYYYMMDD_HHMMSS.sql.gz | \
  mysql -h 127.0.0.1 -u hotel_migrator -p hotel_booking_db

# 3. Khởi động lại Backend và kiểm tra /api/health
pm2 start aurora-hotel-backend
curl https://your-hotel-domain.com/api/health
```

### Giám sát & Cập nhật phiên bản
- **Log ứng dụng:** `backend/logs/error.log`, `backend/logs/combined.log`, `pm2 logs aurora-hotel-backend`.
- **Nhật ký nghiệp vụ (Audit Trail):** theo dõi trực tiếp tại **Admin Portal → Khách hàng & Tài khoản → Nhật ký trạng thái**.
- **Dung lượng đĩa:** định kỳ kiểm tra `df -h` (Linux) / dung lượng `backend/uploads/` và `backend/logs/`.
- **Cập nhật phiên bản mới:**
  1. Backup DB thủ công trước khi cập nhật.
  2. `git pull`, `npm ci`, `npx prisma generate`, `npx prisma migrate deploy` (nếu có migration mới).
  3. Build lại `backend` (`npm run build`) và `frontend` (`npm run build`).
  4. `pm2 reload aurora-hotel-backend` và kiểm tra `/api/health` + luồng đặt phòng cơ bản.

---

## 9. Khắc phục lỗi phổ biến

| Lỗi gặp phải | Nguyên nhân thường gặp | Cách xử lý |
| --- | --- | --- |
| `Table 'hotel_booking_db.bookings' doesn't exist` | Chưa chạy Prisma Migration lên MySQL | Chạy `npm run prisma:migrate:deploy` trong `backend/` |
| `Invalid environment configuration` khi khởi động | Thiếu biến `.env`, `JWT_SECRET < 32` ký tự ở production hoặc hai JWT secret trùng nhau | Kiểm tra lại `backend/.env` theo `.env.production.example` |
| CORS error khi Frontend gọi API | `FRONTEND_URL` ở `backend/.env` không khớp chính xác scheme/domain trình duyệt (`https://...`) | Cập nhật `FRONTEND_URL` đúng domain HTTPS và reload PM2 |
| Cookie đăng nhập không lưu hoặc refresh thất bại `403` | Truy cập sai domain hoặc reverse proxy thiếu header `Origin`/`X-Forwarded-Proto` | Kiểm tra cấu hình `proxy_set_header` trong Nginx |
| VNPay trả về `503` ở Production | Chưa cấu hình `VNPAY_TMN_CODE` hoặc `VNPAY_HASH_SECRET` | Điền credentials merchant VNPay vào `backend/.env` |
| Ảnh phòng upload cục bộ không tải được sau deploy | Chưa proxy `/uploads/` trong Nginx | Kiểm tra block `location /uploads/` trong [docs/nginx.hotel.conf](file:///c:/it/docs/nginx.hotel.conf) |
