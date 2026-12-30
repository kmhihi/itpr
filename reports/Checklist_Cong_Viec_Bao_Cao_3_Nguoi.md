# BẢNG PHÂN CÔNG &amp; CHECKLIST QUẢN LÝ DỰ ÁN CHI TIẾT (NHÓM 3 THÀNH VIÊN)

**Học phần:** INS3044 — Quản lý Dự án Công nghệ Thông tin (*IT Project Management*)  
**Đề tài:** Quản lý Dự án Hệ thống Đặt phòng Khách sạn **Aurora Grand Hotel** (*Số 1 Trịnh Văn Bô, Xuân Phương, Hà Nội*)  
**Mô hình Hệ thống:** Prototype Web Tĩnh chạy trình duyệt ([docs/3_Prototype/](file:///c:/it/docs/3_Prototype/index.html) — Không cần SQL, hỗ trợ **GitHub Pages** &amp; giải nén `.ZIP`), **4 hạng phòng (`12 phòng P101–P403`)**, **3 chức năng cốt lõi**, xử lý đặt phòng **`&lt; 2 phút`**.  
**Tổng quỹ công:** **360 giờ** (`120 giờ/thành viên × 3 người` trong 12 tuần thi công + 2 tuần đệm `W13–W14`).

---

## PHẦN 1. TỔNG QUAN PHÂN VAI &amp; QUỸ GIỜ CÔNG THEO GIAI ĐOẠN (360 GIỜ)

| Thành viên | Vai trò PMO Phụ trách Chính | GĐ1 (W1) | GĐ2 (W2–3) | GĐ3 (W4–8) | GĐ4 (W9–10) | GĐ5 (W11–12) | Tổng giờ | Định mức Quy đổi | Sản phẩm Bàn giao Trọng tâm |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| **TV1 — Kim Anh** | **Project Manager (PM) &amp; Business Analyst (BA)** | 14h | 26h | 24h | 26h | 30h | **120h** | 18.000.000đ | Charter, SMART, Scope, WBS 3 cấp, Lịch MS Project XML (`480h` CPM), Sổ Rủi ro, Trello 18 thẻ, Báo cáo VNU-IS &amp; 14 Slide. |
| **TV2 — Kim Ngân** | **UI/UX Designer &amp; Frontend Lead** | 5h | 10h | 80h | 15h | 10h | **120h** | 14.400.000đ | Design System Luxury Boutique, Giao diện Tìm kiếm 4 hạng phòng, Modal Đặt &amp; In Hóa đơn, Bảng Lễ tân, Responsive &amp; Song ngữ VI/EN. |
| **TV3 — Quỳnh Hương** | **App Logic &amp; QA Testing Lead** | 5h | 10h | 80h | 20h | 5h | **120h** | 14.400.000đ | Lưu trữ `localStorage` &amp; Seed 12 phòng (`P101–P403`), Thuật toán nửa mở chống đặt trùng, Tính VAT 10% + Phí 5%, Bộ 8 Test Case (`TC01–TC08`), GitHub Pages. |
| **Cộng** | **Tổng hợp Nhóm Thực hiện** | **24h** | **46h** | **184h** | **61h** | **45h** | **360h** | **46.800.000đ** *(Nhân công)* | Prototype chạy trình duyệt không SQL + Hồ sơ `.ZIP` đủ 4 hạng mục INS3044. |

---

## PHẦN 2. CHECKLIST CHI TIẾT TỪNG THÀNH VIÊN

### 2.1 Thành viên 1: Kim Anh (`TV1` — PM &amp; BA | 120 giờ)
- [x] **Khởi tạo &amp; Phạm vi (`WBS 1.1–1.3`):** Chốt mô tả đề tài *Aurora Grand Hotel* (4 hạng phòng; thay thế điện thoại/Excel; 3 chức năng cốt lõi; xử lý `&lt; 2 phút`), 3 mục tiêu SMART (`SO1–SO3`) và ranh giới *Included / Excluded* (không cài đặt SQL ngoài).
- [x] **WBS &amp; Lịch trình CPM (`WBS 1.4, 2.1`):** Dựng cây WBS 3 cấp (5 giai đoạn, 21 gói việc, 5 mốc `M1–M5`) và lịch 26 dòng tại [2_Schedule_INS3044.xml](file:///c:/it/docs/2_Schedule_INS3044.xml) (Đường găng 480h = 12 tuần + 2 tuần đệm `W13–W14`).
- [x] **Ngân sách, Rủi ro &amp; Truyền thông (`WBS 1.2, 2.3`):** Lập RACI, dự toán Bottom-Up `52,0M PV + 8,0M Dự phòng = 60,0M Baseline` &amp; S-Curve, sổ `R1–R8`, quy trình kiểm soát thay đổi CCB, và cập nhật 18 thẻ trên [trello_simulator.html](file:///c:/it/docs/trello_simulator.html).
- [x] **Báo cáo &amp; Slide (`WBS 5.1–5.2`):** Hoàn thiện Báo cáo học thuật ([Bao_Cao_PMP_Nhap_Hoan_Chinh_VI.md](file:///c:/it/docs/Bao_Cao_PMP_Nhap_Hoan_Chinh_VI.md)), 2 bản HTML xuất PDF ([1_Final_Report_PMP_EN.html](file:///c:/it/docs/1_Final_Report_PMP_EN.html), [1_Bao_Cao_PMP_Hoan_Chinh_VI.html](file:///c:/it/docs/1_Bao_Cao_PMP_Hoan_Chinh_VI.html)) và 14 Slide thuyết trình ([4_Presentation_Slides_INS3044.html](file:///c:/it/docs/4_Presentation_Slides_INS3044.html)).
- [ ] **Việc chốt cuối Tuần 14:** Điền MSSV của 3 bạn lên trang bìa, xuất PDF báo cáo/lịch/slide và kiểm tra gói `.ZIP` nộp lên MS Teams.

### 2.2 Thành viên 2: Kim Ngân (`TV2` — UI/UX &amp; Frontend Lead | 120 giờ)
- [x] **Hệ thống Thiết kế (`WBS 2.4`):** Thiết lập bộ màu Luxury Boutique (`#F6F5EF` Ivory, `#DCE8DF` Sage, `#536F58` Forest, `#B49A70` Champagne, `#30352F` Charcoal), typography `Cormorant Garamond` + `Lato` trong [styles.css](file:///c:/it/docs/3_Prototype/styles.css).
- [x] **Chức năng 1 — Tìm kiếm Thời gian thực (`WBS 3.3`):** Dựng thanh tìm kiếm `[Check-in, Check-out)`, lọc 4 hạng phòng &amp; số khách, lưới 12 phòng (`P101–P403`) kèm đồ họa SVG phòng mẫu và thông báo ảnh minh họa bắt buộc.
- [x] **Chức năng 2 — Đặt phòng &amp; Hóa đơn Tự động (`WBS 3.4`):** Dựng Modal đặt phòng hiển thị bảng kê Giá + VAT 10% + Phí DV 5%, Modal in hóa đơn `AUR-2026-xxx` và tab *Đơn của tôi* trong [index.html](file:///c:/it/docs/3_Prototype/index.html).
- [x] **Chức năng 3 — Bảng Điều khiển Lễ tân &amp; Song ngữ (`WBS 3.5–3.6`):** Dựng 4 thẻ KPI, sơ đồ trạng thái 12 phòng, bảng xử lý Check-in/Check-out/Thu tiền/Hủy, chuyển ngữ `VI/EN` và Responsive Desktop/Mobile.
- [ ] **Việc chốt cuối:** Chạy thử trực tiếp kịch bản Demo 3 chức năng (`&lt; 2 phút`) trước buổi thuyết trình 15 phút.

### 2.3 Thành viên 3: Quỳnh Hương (`TV3` — App Logic &amp; QA Lead | 120 giờ)
- [x] **Dữ liệu Mẫu &amp; Bền vững Trình duyệt (`WBS 2.2, 3.1`):** Thiết lập seed 12 phòng 4 hạng (`P101–P403`, gồm `P203` bảo trì) &amp; 2 đơn mẫu, lưu bền vững qua `F5` trên `localStorage` (`aurora_pmo_prototype_v1`) trong [app.js](file:///c:/it/docs/3_Prototype/app.js).
- [x] **Thuật toán Chống Đặt trùng &amp; Hóa đơn (`WBS 2.5, 3.2`):** Cài đặt kiểm tra nửa mở `isRoomAvailable()` ngăn chặn double-booking tuyệt đối nhưng vẫn cho phép nhận phòng ngay trong ngày khách trước trả phòng; tính `computePricing()` (10% VAT + 5% Phí DV) và chống XSS bằng `escapeHtml()`.
- [x] **Nghiệp vụ Lễ tân &amp; Reset (`WBS 2.3`):** Cài đặt logic thu tiền, Check-in, Check-out, Hủy đơn (có xác nhận), bật/tắt bảo trì phòng, tính KPI doanh thu thực và nút `Reset Demo Data`.
- [x] **Kiểm thử QA &amp; Phát hành Tĩnh (`WBS 4.1, 4.3`):** Xây dựng 8 kịch bản kiểm thử (`TC01–TC08`) chạy hoàn toàn trên trình duyệt không cần SQL.
- [ ] **Việc chốt cuối:** Kiểm thử `8/8` Test Cases trên Chrome/Edge, đẩy thư mục `docs/` lên GitHub Pages lấy link chạy thật và test giải nén mở `3_Prototype/index.html` từ file `.ZIP`.
