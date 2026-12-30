# HƯỚNG DẪN & YÊU CẦU CÔNG VIỆC CHI TIẾT CHO THÀNH VIÊN 2 (TV2)

**Vai trò:** UI/UX Designer & Frontend Developer (Kiêm Biên tập & Dàn trang Báo cáo PDF / Slide)  
**Dự án:** Aurora Grand Hotel — Hotel Reservation and Booking System (`INS3044 – IT Project Management`)  
**Tài liệu liên quan:** [Checklist_Cong_Viec_Bao_Cao_3_Nguoi.md](file:///c:/it/docs/Checklist_Cong_Viec_Bao_Cao_3_Nguoi.md) | [index.html](file:///c:/it/prototype/index.html) | [styles.css](file:///c:/it/prototype/styles.css) | [app.js](file:///c:/it/prototype/app.js)

---

## 1. TỔNG QUAN VAI TRÒ & BẢN ĐỒ ĐẦU RA CỦA TV2

TV2 chịu trách nhiệm trực tiếp vào **3 mảng ăn điểm lớn** của đồ án:
1. **Phần Vật tư & Hạ tầng (Mục 4.2)** — đóng góp vào cụm **2.0 điểm Resource Management**.
2. **Phần Giao diện, User Flow & Hình ảnh Prototype (Mục 7 + Demo Slide)** — bảo vệ trọn **2.5 điểm Prototype** và **bản trình bày 15 phút**.
3. **Phần Dàn trang, Chuẩn hóa PDF & Thiết kế Slide (Mục 8)** — ăn trọn **0.5 điểm Report Format** và tạo thiện cảm chuyên nghiệp cho toàn bộ báo cáo.

| STT | Nhiệm vụ chính của TV2 | Đầu vào cần nhận (Input) | Đầu ra phải giao (Output Deliverables) | Người nhận kiểm tra |
| :---: | :--- | :--- | :--- | :---: |
| **NV1** | Viết **Mục 4.2: Vật tư, Hạ tầng & Ràng buộc** | Chốt phạm vi từ TV1 (`In/Out-Scope`) | Bảng hạ tầng 5 nhóm + Mô tả môi trường chạy + 3 ràng buộc | TV1 |
| **NV2** | Viết **Mục 7 (UI/UX)**: Sơ đồ User Flow, Đặc tả UI & Bộ 4 ảnh Prototype | Bản Web trong `c:\it\prototype\` | `User_Flow_Diagram.png` + Đoạn mô tả UI/Responsive + 4 ảnh chụp sạch (`Fig_7_1`–`Fig_7_4`) | TV3, TV1 |
| **NV3** | **Chuyển ngữ Prototype** (`VI` $\rightarrow$ `EN`) & chụp lại ảnh EN | Bộ thuật ngữ Glossary từ mục 5.2 & thống nhất tiền tệ với TV1/TV3 | Bản `index.html` & `app.js` Tiếng Anh chạy không lỗi + Bộ 4 ảnh bản Tiếng Anh | TV3 |
| **NV4** | **Dàn trang Báo cáo tổng** & xuất `1_Final_Report.pdf` | Toàn bộ text/bảng/ảnh của TV1, TV2, TV3 | File Word chuẩn + File `1_Final_Report.pdf` đủ Bìa, Mục lục tự động, List of Figures/Tables | TV3 (QA), TV1 |
| **NV5** | **Thiết kế Slide (`4_Presentation_Slides.pptx`)** & chạy **Live Demo 5 phút** | Tóm tắt nội dung các mục từ TV1 & TV3 | Bộ 12 Slide (16:9) + Kịch bản bấm demo mượt mà trên trình duyệt | Cả nhóm |

---

## 2. NHIỆM VỤ 1 — VIẾT MỤC 4.2: VẬT TƯ, HẠ TẦNG & RÀNG BUỘC (THUỘC CỤM 2.0Đ)

### 2.1. Yêu cầu nội dung cần đạt
Giảng viên chấm cụm *Resource Management (2.0đ)* theo tiêu chí: **nhân sự + vật tư/hạ tầng + ngân sách + các ràng buộc (constraints)**. TV2 phụ trách phần Vật tư/Hạ tầng sao cho khớp hoàn toàn với bảng Ngân sách của TV3 (Mục 4.3).

### 2.2. Khung nội dung chi tiết cần đưa vào báo cáo

#### A. Bảng Yêu cầu Vật tư & Hạ tầng (Materials & Infrastructure Requirements)

| Nhóm tài nguyên | Công cụ / Thiết bị cụ thể | Số lượng | Mục đích sử dụng trong dự án |
| :--- | :--- | :---: | :--- |
| **Phần cứng (Hardware)** | Laptop cá nhân (RAM $\ge$ 8GB, CPU Intel Core i5 / AMD Ryzen 5 trở lên, màn hình tối thiểu `1366×768`) | 3 máy | Lập trình Prototype, chạy MS Project, soạn báo cáo & trình chiếu Live Demo |
| **Lập tiến độ (Scheduling)** | Microsoft Project (hoặc ProjectLibre tương đương) | 1 bản quyền | Lập lịch 26 công việc, thiết lập Predecessors, Milestones & Đường găng (Critical Path) |
| **Quản lý tác vụ & Giao tiếp** | Trello / Jira Cloud (Free tier), Microsoft Teams, Zalo | 1 không gian chung | Quản lý Kanban 4 cột (18 thẻ), họp đồng bộ hàng tuần & lưu biên bản |
| **Thiết kế & Phát triển Web** | Visual Studio Code, Git/GitHub, Figma / Draw.io, Trình duyệt Chrome / Edge (hỗ trợ HTML5 & `localStorage`) | 3 bộ | Vẽ User Flow/WBS, viết HTML/CSS/JS, kiểm soát phiên bản code & chạy kiểm thử |
| **Biên tập & Trình bày** | Microsoft Word / Google Docs, Excel, PowerPoint / Canva | 1 bộ | Vẽ S-Curve, dàn trang báo cáo chuẩn học thuật xuất PDF & thiết kế Slide |

#### B. Mô tả Môi trường Vận hành & 3 Ràng buộc Hạ tầng (Infrastructure Constraints)
TV2 viết thêm 1 đoạn ngắn (khoảng 100–150 chữ) nêu rõ 3 ràng buộc thực tế giúp bảo vệ lựa chọn kiến trúc:
1. **Ràng buộc Chi phí & Máy chủ (Zero-Server Constraint):** Nhằm tối ưu ngân sách (giữ tổng Cost Baseline trong mức 60.000.000 VNĐ) và loại bỏ rủi ro sập server khi demo trên lớp, Prototype được thiết kế chạy 100% ở phía trình duyệt (*Client-side Static Web*), lưu trạng thái tạm bằng `localStorage` thay vì thuê Cloud Server/Database trả phí.
2. **Ràng buộc Thiết bị Trình chiếu (Display Compatibility):** Máy chiếu lớp học thường có độ phân giải thấp (`1280×720` hoặc `1366×768`). Do đó giao diện bắt buộc phải áp dụng CSS Responsive để không bị vỡ bảng hoặc tràn nút khi trình chiếu.
3. **Ràng buộc Phụ thuộc Trình duyệt (Browser Storage Constraint):** Dữ liệu đặt phòng lưu cục bộ trên từng trình duyệt (`aurora_hotel_bookings_v1`), không đồng bộ xuyên thiết bị theo thời gian thực.

### 2.3. Checklist hoàn thành Nhiệm vụ 1
- [ ] Điền đủ 5 nhóm tài nguyên, số lượng khớp với bảng chi phí của TV3 (3 người, 1 MS Project, không thuê server cloud trả phí).
- [ ] Viết đủ phần giải thích môi trường Client-side & 3 ràng buộc hạ tầng.
- [ ] Gắn tên bảng chuẩn phía trên: `Table X: Materials and Infrastructure Requirements`.

---

## 3. NHIỆM VỤ 2 — VIẾT MỤC 7 (PHẦN UI/UX): USER FLOW, ĐẶC TẢ GIAO DIỆN & BỘ 4 ẢNH PROTOTYPE

Phần này bổ trợ trực tiếp cho **2.5 điểm Prototype**, chứng minh giao diện được thiết kế có hệ thống chứ không làm ngẫu hứng.

### 3.1. Vẽ Sơ đồ Luồng Người dùng (`User_Flow_Diagram.png`)
* **Công cụ khuyên dùng:** Draw.io (`diagrams.net`) hoặc Figma.
* **Cấu trúc sơ đồ gồm 2 làn (2 Swimlanes / 2 Flows rõ ràng):**
  1. **Luồng 1 — Cổng Khách hàng (Guest Portal Flow):**
     `[Truy cập Web]` $\rightarrow$ `[Chọn ngày Check-in/out, Số khách, Hạng phòng]` $\rightarrow$ `[Bấm Tìm phòng trống]` $\rightarrow$ `<Kiểm tra trùng lịch>` $\rightarrow$ *(Nếu hết phòng: Khóa nút "Đã kín lịch")* / *(Nếu còn trống: Bấm "Đặt phòng ngay")* $\rightarrow$ `[Mở Modal Đặt phòng: Nhập thông tin + Xem tạm tính 10% VAT]` $\rightarrow$ `[Hoàn tất Đặt phòng]` $\rightarrow$ `[Hiện Hóa đơn & Mã AUR-2026-xxx / In hoặc Tra cứu lại]`.
  2. **Luồng 2 — Bảng Điều Khiển Lễ tân (Front-Desk Flow):**
     `[Chuyển tab Bảng Điều Khiển Lễ Tân]` $\rightarrow$ `[Xem 4 KPI & Sơ đồ tình trạng 8 phòng]` $\rightarrow$ `[Tìm kiếm / Lọc trạng thái Booking]` $\rightarrow$ `[Chọn thao tác: Check-in / Check-out / Hủy / Xem Hóa đơn]` $\rightarrow$ `[Cập nhật lại KPI, Sơ đồ phòng & Trạng thái trống bên Cổng Khách hàng]` *(kèm nhánh phụ: `[Bấm Khôi phục dữ liệu mẫu]` $\rightarrow$ `[Reset về 4 đơn mặc định])*.
* **Chuẩn xuất file:** Nền trắng, chữ tối thiểu 12pt, mũi tên thẳng không đè chữ, xuất PNG độ phân giải cao (`2x` hoặc `300 dpi`).

### 3.2. Viết Đặc tả Hệ thống Thiết kế (UI/UX Design Specifications)
Dựa trên đúng mã nguồn hiện có trong [styles.css](file:///c:/it/prototype/styles.css) và [index.html](file:///c:/it/prototype/index.html), TV2 tóm tắt thành 1 bảng nhỏ gọn trong Mục 7:

* **Bảng màu nhận diện (Color System — từ `styles.css` dòng 1–18):**
  * Màu chủ đạo thương hiệu: Deep Navy `#0f2a4a` (`--navy`), Gold `#c9a24d` (`--gold`), nền kem nhẹ `#f8f6f2` (`--cream`), nền thẻ trắng `#ffffff` (`--white`).
  * Hệ thống màu trạng thái ngữ nghĩa (Semantic Status Colors):
    - *Còn trống / Đã trả phòng (`Available / Checked-out`):* Xanh lá `#15803d` trên nền `#dcfce7`.
    - *Chờ Check-in (`Confirmed`):* Vàng hổ phách `#b45309` trên nền `#fef3c7`.
    - *Đang lưu trú (`Checked-in`):* Xanh dương `#1d4ed8` trên nền `#dbeafe`.
    - *Hết phòng / Hủy (`Unavailable / Cancelled`):* Đỏ `#b91c1c` trên nền `#fee2e2` hoặc Xám `#64748b`.
* **Kiểu chữ & Phân cấp (Typography):** Tiêu đề lớn dùng `Georgia, serif` tạo cảm giác sang trọng ngành khách sạn; nội dung & bảng biểu dùng `'Segoe UI', system-ui, sans-serif` dễ đọc số liệu.
* **Phân cấp 4 Hạng phòng trực quan:** `Standard` (`.visual-standard`: Slate), `Deluxe` (`.visual-deluxe`: Ocean Blue), `Executive Suite` (`.visual-executive`: Navy-Gold), `Presidential Suite` (`.visual-presidential`: Dark Bronze-Gold).
* **Khả năng thích ứng & In ấn (Responsive & Print — từ `styles.css` dòng 919–955):**
  * Desktop (`> 900px`): Thanh tìm kiếm 5 cột ngang, lưới phòng tự động chia cột (`minmax(280px, 1fr)`).
  * Tablet (`<= 900px`): Thanh tìm kiếm co về 2 cột, nút tìm kiếm dàn full 2 cột.
  * Mobile (`<= 600px`): Form đặt phòng, hóa đơn và thanh tìm kiếm chuyển 1 cột dọc.
  * Chế độ In Hóa đơn (`@media print`): Ẩn toàn bộ giao diện nền và nút bấm (`.no-print`), chỉ giữ lại nội dung `#invoice-modal` để in trực tiếp ra giấy/PDF.

### 3.3. Quy trình Chụp & Chú thích Bộ 4 Ảnh màn hình chuẩn
**Quy tắc chụp ảnh sạch trước khi bấm nút chụp (`Win + Shift + S` hoặc DevTools Capture):**
1. Mở [index.html](file:///c:/it/prototype/index.html) ở kích thước cửa sổ `1366×768` hoặc `1280×720`, mức zoom trình duyệt **100%**, ẩn thanh bookmark (`Ctrl + Shift + B`) để ảnh không bị lộn xộn.
2. Vào tab Lễ tân bấm **"Khôi phục dữ liệu mẫu"** trước để đảm bảo dữ liệu trên ảnh đẹp, chuẩn xác.
3. Dùng khung viền xám nhạt `1px` quanh ảnh trong Word để ảnh không bị hòa lẫn vào nền trắng trang giấy.

**Danh sách 4 ảnh bắt buộc cần chụp & chú thích:**
* **Ảnh 7.1 (`Fig_7_1_Guest_Portal_Search.png`):** Mở tab *Cổng Khách Hàng*, giữ ngày mặc định (Hôm nay $\rightarrow$ +2 ngày) để trên màn hình hiển thị rõ **Thanh tìm kiếm** và **ít nhất 1 phòng màu xanh "Còn trống"** cạnh **Phòng 201 đang báo "Hết phòng ngày chọn" / nút "Đã kín lịch"** (chứng minh tính năng 1 + chặn trùng lịch).
* **Ảnh 7.2 (`Fig_7_2_Booking_Modal.png`):** Bấm *"Đặt phòng ngay"* ở một phòng trống (ví dụ Phòng 102 hoặc 202), điền sẵn thông tin mẫu đẹp vào các ô (*Họ tên, SĐT, Email, Phương thức thanh toán*) và chụp rõ khung **Tạm tính chi phí gồm Tiền phòng + 10% VAT + Tổng thanh toán**.
* **Ảnh 7.3 (`Fig_7_3_Invoice_Confirmation.png`):** Bấm hoàn tất để mở **Modal Phiếu Xác Nhận & Hóa Đơn** có mã `AUR-2026-105`, trạng thái, chi tiết khách & nút **In Hóa đơn**.
* **Ảnh 7.4 (`Fig_7_4_FrontDesk_Dashboard.png`):** Chuyển sang tab *Bảng Điều Khiển Lễ Tân*, chụp đầy đủ **4 thẻ KPI** (tổng phòng, công suất %, đơn chờ Check-in, doanh thu), **Sơ đồ 8 phòng 3 màu** và **Bảng Danh sách Bookings** thấy rõ các nút `Hóa đơn`, `Check-in`, `Check-out`, `Hủy`.

### 3.4. Checklist hoàn thành Nhiệm vụ 2
- [ ] Vẽ xong `User_Flow_Diagram.png` đủ 2 luồng Khách hàng & Lễ tân.
- [ ] Viết xong mục Đặc tả UI/UX (màu sắc, font, 4 hạng phòng, Responsive & Print).
- [ ] Chụp đủ 4 ảnh `Fig_7_1` đến `Fig_7_4` rõ nét, không dính thanh bookmark cá nhân.

---

## 4. NHIỆM VỤ 3 — CHUYỂN NGỮ PROTOTYPE SANG TIẾNG ANH & ĐỒNG BỘ TIỀN TỆ

Khi nhóm chuyển sang làm bản nộp chính thức bằng Tiếng Anh (theo Bước 4.1 của quy trình chung), TV2 phụ trách dịch toàn bộ phần giao diện hiển thị trong 2 file dưới đây (tuyệt đối **không sửa tên biến/ID** trong code để tránh làm gãy logic JavaScript của TV3).

### 4.1. Bản đồ Dịch chi tiết trong [index.html](file:///c:/it/prototype/index.html)

| Vị trí dòng | Chuỗi Tiếng Việt hiện tại | Chuỗi Tiếng Anh chuẩn cần thay |
| :---: | :--- | :--- |
| Dòng 2 & 6 | `lang="vi"`, `<title>... Hệ thống Đặt phòng & Quản lý Khách sạn</title>` | `lang="en"`, `<title>Aurora Grand Hotel — Hotel Reservation & Booking System</title>` |
| Dòng 21–27 | `Cổng Khách Hàng (Đặt phòng)`, `Bảng Điều Khiển Lễ Tân` | `Guest Portal (Booking)`, `Front-Desk Dashboard` |
| Dòng 37–39 | `Prototype Chức Năng`, `Trải nghiệm lưu trú đẳng cấp...` | `Functional Prototype`, `Luxury Stay Experience, Instant Room Reservation` + mô tả ngắn Tiếng Anh |
| Dòng 43–69 | Nhãn form: `Ngày nhận phòng`, `Ngày trả phòng`, `Số lượng khách`, `Hạng phòng`, `Tất cả hạng phòng`, `Tìm phòng trống` | `Check-in Date`, `Check-out Date`, `Guests` (`1 Guest`, `2 Guests`...), `Room Type` (`All Room Types`), `Search Available Rooms` |
| Dòng 78–83 | `Danh sách Phòng & Tình trạng trống`, `Chỉ hiện phòng còn trống` | `Rooms & Real-Time Availability`, `Show available rooms only` |
| Dòng 96–101 | `Tra cứu Đặt phòng của bạn`, `Nhập mã Booking...`, `Tra cứu` | `Lookup Your Reservation`, `Enter Booking Code (e.g. AUR-2026-101)...`, `Search` |
| Dòng 113–117 | `Bảng Điều Khiển Lễ Tân & Quản Lý Đặt Phòng`, `Khôi phục dữ liệu mẫu` | `Front-Desk Dashboard & Booking Management`, `Reset Demo Data` |
| Dòng 129–134 | `Sơ đồ Tình trạng Phòng hiện tại`, `Đang trống`, `Đã đặt (Sắp đến)`, `Đang có khách` | `Live Room Status Board`, `Available`, `Reserved (Upcoming)`, `Occupied` |
| Dòng 144–167 | `Danh sách Đơn Đặt Phòng`, bộ lọc trạng thái (`Tất cả trạng thái`, `Đã xác nhận`...), 7 tiêu đề cột bảng | `Reservation List (Bookings)`, filter (`All Statuses`, `Confirmed`, `Checked-in`, `Checked-out`, `Cancelled`), headers (`Booking ID`, `Guest`, `Room`, `Check-in / Out`, `Total`, `Status`, `Actions`) |
| Dòng 184–229 | Tiêu đề & nhãn Modal Đặt phòng, 3 phương thức thanh toán, `Hủy bỏ`, `Hoàn tất Đặt phòng & Xuất Hóa đơn` | `Confirm Reservation Details`, `Pay at Front Desk` / `Bank Transfer / QR` / `Credit / Debit Card (Visa/Master)`, `Cancel`, `Complete Booking & Generate Invoice` |
| Dòng 240–248 | `Phiếu Xác Nhận & Hóa Đơn Đặt Phòng`, `Đóng`, `In Hóa đơn` | `Booking Confirmation & Invoice`, `Close`, `Print Invoice` |
| Dòng 258 | `Đồ án môn học INS3044... (Nhóm 3 thành viên)` | `INS3044: IT Project Management Final Project (Group of 3)` |

### 4.2. Bản đồ Dịch chi tiết phần hiển thị trong [app.js](file:///c:/it/prototype/app.js)
* **Dòng 15–92 (`ROOMS` amenities):** Dịch danh sách tiện ích sang Tiếng Anh (ví dụ: `High-Speed Wi-Fi`, `2 Single Beds`, `43" Smart TV`, `Breakfast Included`, `Ocean View`, `King Bed`, `Bathtub`, `Free Minibar`, `Private Butler 24/7`, `Private Pool`...).
* **Dòng 109–127 (`formatDateVN` & `formatCurrency`):**
  - *Nếu giữ tiền VNĐ:* Giữ nguyên `vi-VN` / `VND` (hoặc format `1,200,000 VND`).
  - *Nếu quy đổi sang USD (khuyên dùng nếu báo cáo dùng USD):* Chỉnh `formatCurrency` sang `'en-US'` / `'USD'` và quy đổi giá phòng + `createDefaultBookings()` **sau khi thống nhất tỷ giá với TV1 & TV3**.
* **Dòng 149–216 (`createDefaultBookings`):** Dịch ghi chú (`note`) và `paymentMethod` của 4 đơn mẫu sang Tiếng Anh khớp với thẻ `<select id="book-payment">` trong `index.html`.
* **Dòng 251–270 (`getRoomTodayStatus`):** Dịch `'Đang có khách'` $\rightarrow$ `'Occupied'`, `'Đã đặt (...)'` $\rightarrow$ `'Reserved (...)'`, `'Đang trống'` $\rightarrow$ `'Available'`.
* **Dòng 316–388 (`renderRooms`):** Dịch thông báo tìm kiếm, nhãn `Phòng ${room.number}` $\rightarrow$ `Room ${room.number}`, `'Còn trống'` $\rightarrow$ `'Available'`, `'Hết phòng ngày chọn'` $\rightarrow$ `'Booked'`, `Sức chứa tối đa` $\rightarrow$ `Max Capacity`, `Đặt phòng ngay` $\rightarrow$ `Book Now`, `Đã kín lịch` $\rightarrow$ `Unavailable`.
* **Dòng 403–506 (`openBookingModal`, `getStatusBadgeHtml`, `showInvoiceModal`):** Dịch 4 badge trạng thái (`Confirmed`, `Checked-in`, `Checked-out`, `Cancelled`), nội dung tạm tính (`Room Charge`, `VAT & Service Charge (10%)`, `TOTAL AMOUNT`) và các nhãn hóa đơn.
* **Dòng 523–634 (`renderAdminDashboard`, `handleAdminAction`):** Dịch 4 thẻ KPI, nút `Hóa đơn` $\rightarrow$ `Invoice`, `Hủy` $\rightarrow$ `Cancel`, và các câu thông báo `showToast(...)`.

### 4.3. Checklist hoàn thành Nhiệm vụ 3
- [ ] Thống nhất với TV1 & TV3 về đơn vị tiền tệ (`VND` hay `USD`) trước khi sửa `app.js`.
- [ ] Dịch sạch 100% chữ Tiếng Việt hiển thị trên UI (kiểm tra bằng cách mở cả 2 tab, bấm đủ 2 modal, thử tìm kiếm rỗng, thử các nút Check-in/Check-out/Hủy/Reset).
- [ ] Không để sót lỗi JS sau khi sửa chuỗi (mở `F12` $\rightarrow$ tab `Console` phải sạch không có dòng báo lỗi màu đỏ).
- [ ] **Chụp lại bộ 4 ảnh (`Fig_7_1`–`Fig_7_4`) trên giao diện Tiếng Anh** để chèn vào báo cáo chính thức.

---

## 5. NHIỆM VỤ 4 — DÀN TRANG BÁO CÁO & XUẤT `1_Final_Report.pdf` (MỤC 8 — 0.5Đ)

Rubric chấm điểm `Report Format (0.5đ)` đánh giá độ chuyên nghiệp, sạch sẽ và chuẩn học thuật của file PDF nộp lên Teams. TV2 chịu trách nhiệm ghép bài của cả 3 người vào một file Word/Google Docs chuẩn rồi xuất PDF.

### 5.1. Quy chuẩn Trang Bìa (Cover Page — Bắt buộc đủ 8 thông tin)
1. Tên Trường / Khoa (hoặc Logo trường nếu có).
2. Tên môn học: **INS3044 – IT Project Management**.
3. Tên bài tập: **Final Project Report: Project Management Plan (PMP)**.
4. Tên đề tài & Hệ thống: **Topic 11: Hotel Reservation and Booking System — Aurora Grand Hotel**.
5. Tên giảng viên hướng dẫn (*Instructor*).
6. Bảng thông tin Nhóm (Họ tên, MSSV, Vai trò: PM/BA, UI/FE, Logic/QA của đủ 3 thành viên).
7. Ngày / Tháng / Năm nộp bài (Tuần 14).
8. Một đường viền khung mỏng hoặc dải màu Navy/Gold trang nhã (không dùng quá nhiều màu lòe loẹt).

### 5.2. Quy chuẩn Trình bày Văn bản (Typography & Layout)
* **Khổ giấy & Căn lề:** Khổ A4 (`21 × 29.7 cm`); Lề trên/dưới `2.0 cm`, Lề trái `2.5 cm`, Lề phải `2.0 cm`.
* **Font & Cỡ chữ:** Thống nhất 1 loại font dễ đọc như **Calibri** hoặc **Times New Roman** (hoặc **Segoe UI**).
  - Văn bản thường (*Normal*): `11pt` (Calibri/Segoe UI) hoặc `12pt` (Times New Roman), giãn dòng `1.15–1.3`, khoảng cách đoạn sau `6pt`, căn đều hai bên (*Justify*).
  - *Heading 1* (Các mục lớn 1, 2, 3...): `16pt Bold`, màu Navy `#0f2a4a`, có đường gạch chân mảnh màu Gold/Navy; mỗi Section lớn có thể sang trang mới (*Page Break*) nếu cần gọn gàng.
  - *Heading 2* (Các mục con 1.1, 1.2...): `13pt Bold`, màu `#1a3d66`.
  - *Heading 3* (1.1.1...): `11.5pt Bold Italic` hoặc `SemiBold`.
* **Header & Footer:**
  - Tích chọn **Different First Page** để Trang Bìa không hiện Header/Footer và số trang.
  - *Header:* `INS3044 – IT Project Management | Aurora Grand Hotel Reservation System` (chữ nhỏ `9pt`, màu xám).
  - *Footer:* Bên trái ghi tên nhóm, bên phải đánh số trang dạng `Page X of Y`.

### 5.3. Quy chuẩn Mục lục, Danh mục & Chống vỡ bảng
1. **Trang đầu sau bìa:** Tạo tự động 3 danh mục (bằng *References $\rightarrow$ Table of Contents / Insert Table of Figures* trong Word):
   - **Table of Contents (Mục lục)** — hiển thị tối thiểu đến Heading 2 hoặc Heading 3.
   - **List of Figures (Danh mục Hình ảnh)** — liệt kê tất cả các sơ đồ & ảnh chụp (WBS, Gantt, S-Curve, Risk Heat Map, Trello ×2, User Flow, Prototype ×4).
   - **List of Tables (Danh mục Bảng biểu)** — liệt kê tất cả các bảng (Scope, SMART, Schedule, RACI, Infrastructure, Budget, Risk Register, Communication, Test Cases...).
2. **Đánh số Caption chuẩn:**
   - Mọi Bảng biểu đặt Caption **ở phía trên bảng** (*Table 1: SMART Objectives...*).
   - Mọi Hình ảnh đặt Caption **ở phía dưới ảnh** (*Figure 1: Three-Level WBS Diagram...*).
3. **Kỹ thuật Chống vỡ bảng (Rất hay mất điểm nếu quên):**
   - Bôi đen toàn bộ bảng dài (như Bảng Tiến độ 26 dòng, Risk Register, WBS Dictionary) $\rightarrow$ *Table Properties $\rightarrow$ Row* $\rightarrow$ **Bỏ tích** `Allow row to break across pages`.
   - Chọn hàng tiêu đề đầu tiên của bảng $\rightarrow$ **Tích chọn** `Repeat as header row at the top of each page` để khi bảng sang trang mới vẫn tự lặp lại dòng tiêu đề.
   - **Mẹo bảng quá rộng:** Nếu bảng Risk Register (9 cột) hoặc Schedule (8 cột) bị hẹp chữ trên khổ dọc, hãy tách riêng trang đó sang **khổ ngang (Landscape Section Break)** để bảng rộng rãi, dễ đọc.

### 5.4. Checklist kiểm tra trước khi xuất PDF (`1_Final_Report.pdf`)
- [ ] Đã bấm `Update Field -> Update entire table` cho cả Mục lục, List of Figures và List of Tables ngay trước khi xuất PDF.
- [ ] Không có tiêu đề (Heading) nào nằm trơ trọi ở cuối trang trong khi nội dung nhảy sang trang sau (*Keep with next*).
- [ ] Không có trang trắng thừa bị lọt ở giữa báo cáo.
- [ ] Mọi ảnh chụp (MS Project, Trello, WBS, S-Curve, Heat Map, Prototype) đều rõ chữ khi phóng to 125% trên file PDF.
- [ ] Mở file `1_Final_Report.pdf` bằng trình duyệt/PDF Reader, bấm thử link trên Mục lục xem nhảy đúng trang chưa.

---

## 6. NHIỆM VỤ 5 — THIẾT KẾ SLIDE (`4_Presentation_Slides.pptx`) & KỊCH BẢN LIVE DEMO

Buổi thuyết trình kéo dài đúng **15 phút + Q&A**, bắt buộc có **Demo Prototype** và **Management Challenges**. TV2 phụ trách thiết kế bộ Slide thống nhất thẩm mỹ với Website (`#0f2a4a` Navy & `#c9a24d` Gold).

### 6.1. Khung 12 Slides chuẩn 15 phút (Tỷ lệ 16:9)

| Slide | Nội dung chính | Người trình bày dự kiến | Lưu ý trình bày cho TV2 |
| :---: | :--- | :---: | :--- |
| **1** | **Title Slide:** Tên dự án, môn học, 3 thành viên & vai trò | TV1 | Nền Navy `#0f2a4a` chữ Gold/Trắng sang trọng |
| **2** | **Project Overview & Scope:** Vấn đề của Aurora Grand, In-Scope vs Out-of-Scope (2 cột) | TV1 | Dùng icon dấu tick xanh (In) & dấu chéo đỏ (Out) |
| **3** | **SMART Objectives:** 5 mục tiêu dạng 5 thẻ ngang/lưới | TV1 | Chỉ giữ con số cốt lõi (`12 weeks`, `3/3 features`, `<2 min`, `60M VND`, `>=90%`) |
| **4** | **WBS (3 Levels):** Chèn sơ đồ cây `WBS_Diagram.png` | TV1 | Phóng to sơ đồ cây cho rõ chữ từ cuối lớp |
| **5** | **Timeline & Milestones:** Ảnh MS Project Gantt (đỏ Critical Path) + 5 cột mốc | TV1 | Vẽ mũi tên/vòng tròn highlight đường găng màu đỏ |
| **6** | **Resource & Cost Baseline:** Bảng RACI thu gọn + Biểu đồ `Cost_Baseline_SCurve.png` | TV3 | Đặt RACI bên trái, S-Curve bên phải (50/50) |
| **7** | **Risk Management:** Ma trận `Risk_Heatmap.png` + Highlight top 3 rủi ro cao (`R1, R2, R3`) | TV3 | Không nhồi cả bảng 6 rủi ro dài lên 1 slide |
| **8** | **Communication & Tool Evidence:** Ảnh chụp Trello Board + Lịch họp tuần | TV1 | Hiện 2 ảnh Before/After hoặc Trello + MS Project |
| **9** | **Prototype Architecture & User Flow:** Sơ đồ User Flow + giới thiệu 3 tính năng | **TV2** | Slide chuyển tiếp mượt trước khi mở trình duyệt |
| **10** | **LIVE DEMO (5 phút):** Chiếu trực tiếp `index.html` trên Chrome/Edge | **TV2** | Slide chỉ để chữ *"Live System Demonstration"* làm nền |
| **11** | **Management Challenges & Lessons Learned:** 3 thách thức quản lý thực tế | Cả nhóm / TV1 | Dùng 3 card đối xứng: *Thách thức $\rightarrow$ Giải pháp* |
| **12** | **Conclusion & Q&A:** Tóm tắt giá trị dự án & Cảm ơn | Cả nhóm | Để sẵn mã QR / thông tin cảm ơn |

### 6.2. Kịch bản Thực hành Live Demo 5 phút của TV2 (Slide 10)
*Trước khi lên bục trình bày:* Mở sẵn `prototype/index.html` trên 1 tab trình duyệt ở mức zoom 100%, vào tab Lễ tân bấm **"Reset Demo Data"** để dữ liệu sạch sẽ, rồi quay lại tab *Guest Portal*.

1. **Phút 1 — Chứng minh Tính năng 1 & Chống Overbooking:**
   - Chọn khoảng ngày mặc định (Hôm nay $\rightarrow$ +2 ngày).
   - Chỉ cho giảng viên thấy **Phòng 201 đang báo "Booked / Unavailable"** và nút bị khóa (vì có đơn mẫu `AUR-2026-101` của Trần Minh Quang trùng ngày). Bật/tắt công tắc *"Show available rooms only"* để lọc nhanh.
2. **Phút 2–3 — Chứng minh Tính năng 2 (Đặt phòng & Xuất Hóa đơn):**
   - Chọn **Phòng 202 (Deluxe Family)** đang trống $\rightarrow$ Bấm *"Book Now"*.
   - Nhập nhanh tên khách (ví dụ tên thầy/cô hoặc tên 1 thành viên), chỉ rõ hệ thống **tự động cộng 10% VAT** và tính tổng tiền.
   - Bấm hoàn tất $\rightarrow$ Xuất **Hóa đơn có mã `AUR-2026-105`**, thử bấm vào ô **Lookup** bên dưới để chứng minh tra cứu lại được ngay.
3. **Phút 4–5 — Chứng minh Tính năng 3 (Front-Desk Dashboard & Đồng bộ dữ liệu):**
   - Chuyển sang tab **Front-Desk Dashboard**. Chỉ vào 4 ô **KPI** (*Pending Check-in* và *Revenue* đã tự tăng lên, *Room 202* trên Sơ đồ phòng đã chuyển màu vàng `Reserved`).
   - Tìm mã `AUR-2026-105` vừa tạo, bấm **Check-in** $\rightarrow$ Chỉ cho hội đồng thấy KPI *Occupancy Rate (%)* lập tức nhảy số và ô Phòng 202 chuyển sang màu xanh dương `Occupied`.
   - Bấm thử **Cancel** ở 1 đơn `Confirmed` khác để chứng minh phòng được giải phóng tức thì.
4. **Phương án dự phòng (Backup Plan):** Chuẩn bị sẵn 1 video quay màn hình dài 3 phút chạy lại đúng kịch bản trên (phòng trường hợp máy chiếu trục trặc hoặc trình duyệt máy lớp lỗi).

---

## 7. CHECKLIST TỔNG KẾT & BÀN GIAO CỦA TV2

Trước khi bàn giao file cho TV3 soát lỗi và TV1 đóng gói `.ZIP`, TV2 tự kiểm tra đủ 6 mục sau:

- [ ] **File tài liệu Mục 4.2 & Mục 7 (UI/UX)** đã gửi vào thư mục chung của nhóm.
- [ ] **Thư mục ảnh minh họa của TV2** có đủ 5 ảnh nét cao: `User_Flow_Diagram.png`, `Fig_7_1` (bản EN), `Fig_7_2` (bản EN), `Fig_7_3` (bản EN), `Fig_7_4` (bản EN).
- [ ] **Thư mục `3_Prototype/`** (`index.html`, `styles.css`, `app.js`) đã được chuyển ngữ 100% sang Tiếng Anh, thống nhất tiền tệ và test không có lỗi console.
- [ ] **File Báo cáo hoàn chỉnh (`1_Final_Report.pdf`)** đã ghép đầy đủ bài của TV1 + TV2 + TV3, có Cover Page, TOC, List of Figures, List of Tables, không vỡ bảng, không lỗi font.
- [ ] **File Slide (`4_Presentation_Slides.pptx`)** đã hoàn chỉnh 12 slides chuẩn 16:9, không bị tràn chữ.
- [ ] **Video quay màn hình dự phòng** cho kịch bản Demo 5 phút đã lưu sẵn trên USB/Google Drive để mang đi thuyết trình.
