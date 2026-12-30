# KHUNG QUY TRÌNH CHI TIẾT THỰC HIỆN ĐỒ ÁN INS3044 (NHÓM 3 NGƯỜI)

**Đề tài:** Hệ thống Đặt phòng và Quản lý Khách sạn (*Aurora Hotel Reservation & Booking System*)  
**Mục tiêu:** Đạt trọn bộ tiêu chí chấm điểm (10/10) với quy trình phối hợp rõ người, rõ việc, rõ công cụ và đầu ra.

---

## Tổng quan Luồng Quy trình 5 Giai đoạn

```text
[GĐ 1: Khởi tạo & Setup Công cụ] ──▶ [GĐ 2: Hoàn thiện Công cụ PM & Sơ đồ]
                                                    │
                                                    ▼
[GĐ 5: Slide, Diễn tập & Nộp ZIP] ◀── [GĐ 4: Dịch Anh & Xuất PDF] ◀── [GĐ 3: Test & Chốt Prototype]
```

---

## GIAI ĐOẠN 1: KHỞI TẠO & THIẾT LẬP CÔNG CỤ QUẢN LÝ (Ngày 1 – Ngày 3)

**Mục tiêu:** Thiết lập môi trường làm việc thật để có minh chứng (Evidence) cho mục *Communication & Collaboration (1.0 điểm)*.

### Bước 1.1. Phân vai & Chốt thông tin nhóm
* **Phụ trách:** Cả nhóm (TV1 điều phối).
* **Việc cần làm:**
  - [ ] Điền Họ tên & MSSV vào bảng cơ cấu nhóm trong `PMP_Phan1_Scope_WBS_VI.md`:
    - **TV1:** Project Manager (PM) & Business Analyst (BA)
    - **TV2:** UI/UX Designer & Frontend Developer
    - **TV3:** JavaScript Logic Developer & QA Tester
  - [ ] Thống nhất giờ họp cố định hàng tuần (ví dụ: 20h00 Chủ nhật hàng tuần qua MS Teams/Google Meet).

### Bước 1.2. Khởi tạo Bảng quản lý công việc (Trello hoặc Jira)
* **Phụ trách:** TV1 tạo Board; TV2 & TV3 tham gia và cập nhật thẻ.
* **Cách làm chi tiết:**
  1. Tạo Board tên: `INS3044 - Aurora Hotel Booking System`.
  2. Tạo đúng 4 cột (Lists): `To Do` | `In Progress` | `Testing / Review` | `Done`.
  3. Tạo bộ nhãn màu (*Labels*): `Planning` (Xanh dương), `UI/UX` (Tím), `Development` (Cam), `QA/Testing` (Đỏ), `Docs & Slides` (Xanh lá).
  4. Nhập danh sách **18 thẻ công việc mẫu** (ở Phụ lục A cuối tài liệu này), gán đúng người phụ trách (*Members*) và ngày hết hạn (*Due Date*).
  5. **Bắt buộc:** Chụp ảnh màn hình bảng Trello lần 1 (khi các thẻ đang ở `To Do` / `In Progress`) lưu vào thư mục `minh_chung/`.

### Bước 1.3. Chốt Khung Phạm vi (Scope Sign-off — Milestone M1)
* **Phụ trách:** TV1 chủ trì, TV2 & TV3 phản biện.
* **Việc cần làm:**
  - [ ] Rà soát `Project Description`, bảng `In-Scope / Out-of-Scope` và `5 mục tiêu SMART` trong `PMP_Phan1_Scope_WBS_VI.md`.
  - [ ] Ký xác nhận (chốt trong group chat/biên bản họp số 1) để tránh phát sinh tính năng ngoài luồng (*Scope Creep*).

---

## GIAI ĐOẠN 2: XÂY DỰNG TÀI LIỆU & BIỂU ĐỒ QUẢN LÝ DỰ ÁN (Ngày 4 – Ngày 10)

**Mục tiêu:** Chuyển hóa các bảng dữ liệu trong bản nháp thành biểu đồ chuyên nghiệp (4.0 điểm phần Planning & Resource & Risk).

### Bước 2.1. Vẽ Sơ đồ Cây WBS (3 cấp độ)
* **Phụ trách:** TV1.
* **Công cụ:** Draw.io (diagrams.net) hoặc Canva / Lucidchart.
* **Cách làm:**
  - [ ] Dùng cấu trúc mục 2 của `PMP_Phan1_Scope_WBS_VI.md` (5 nhánh cấp 1, 13 nhánh cấp 2, 28 đầu việc cấp 3).
  - [ ] Vẽ dạng sơ đồ cây phân cấp từ trên xuống, đánh mã số đầy đủ (`1.0`, `1.1`, `1.1.1`...).
  - [ ] Xuất ảnh PNG độ phân giải cao (`WBS_Diagram.png`).

### Bước 2.2. Nhập Tiến độ & Đường găng vào Microsoft Project
* **Phụ trách:** TV1 (TV3 hỗ trợ rà logic phụ thuộc).
* **Công cụ:** Microsoft Project (hoặc ProjectLibre).
* **Cách làm từng bước:**
  1. Mở Project mới $\rightarrow$ Cài đặt lịch làm việc chuẩn (Start Date = Tuần 1 của kỳ học).
  2. Nhập đúng **26 dòng công việc** từ Bảng 3.1 trong `PMP_Phan2_Schedule_Resource_Risk_Comm_VI.md`.
  3. Nhập chính xác cột `Duration` và cột `Predecessors` (Phụ thuộc).
  4. Đảm bảo 5 dòng **Milestone (`M1`–`M5`)** có `Duration = 0 days` (hiện hình thoi ◆).
  5. Vào tab **Gantt Chart Format** $\rightarrow$ Tích chọn **Critical Tasks** để hiển thị **Đường găng màu đỏ (Critical Path)**.
  6. Lưu file gốc `.mpp` và xuất thêm 1 bản `.pdf` (`Schedule_Gantt.pdf`) + chụp ảnh màn hình rõ nét để chèn vào báo cáo.

### Bước 2.3. Vẽ Biểu đồ Chi phí (S-Curve) & Ma trận Rủi ro (Heat Map)
* **Phụ trách:** TV3 (S-Curve bằng Excel) + TV1 (Risk Heat Map).
* **Cách làm:**
  - [ ] **S-Curve:** Nhập 5 mốc chi phí lũy kế (`3.5M → 13.0M → 37.0M → 45.5M → 52.0M` và đường giới hạn `60.0M`) vào Excel $\rightarrow$ Insert Line Chart có đánh dấu điểm $\rightarrow$ Xuất ảnh `Cost_Baseline_SCurve.png`.
  - [ ] **Risk Heat Map:** Vẽ bảng ma trận `3×3` (Trục dọc: Xác suất 1–3; Trục ngang: Tác động 1–3), tô màu Xanh/Vàng/Đỏ, điền vị trí các mã `R1` đến `R6` vào đúng ô điểm số.

---

## GIAI ĐOẠN 3: KIỂM THỬ & HOÀN THIỆN PROTOTYPE HTML (Ngày 11 – Ngày 15)

**Mục tiêu:** Đảm bảo 3 tính năng cốt lõi trong `c:\it\prototype\` chạy không lỗi và sẵn sàng demo (2.5 điểm).

### Bước 3.1. Tinh chỉnh Giao diện (Nếu cần cá nhân hóa)
* **Phụ trách:** TV2.
* **Kiểm tra:**
  - [ ] Mở `c:\it\prototype\index.html` trên Chrome và Edge ở độ phân giải màn hình laptop (`1366×768`) và màn hình chiếu (`1280×720`).
  - [ ] Kiểm tra tên khách sạn, địa chỉ, danh sách phòng, giá tiền có khớp với báo cáo chưa.

### Bước 3.2. Thực thi Kiểm thử Chức năng (QA Test Cases)
* **Phụ trách:** TV3 test, TV2 sửa nếu phát hiện lỗi.
* **Checklist kiểm thử bắt buộc (Test Cases):**
  - [ ] **TC01 (Tìm kiếm):** Chọn ngày Check-out trước Check-in $\rightarrow$ Hệ thống phải báo lỗi ngày và không cho đặt.
  - [ ] **TC02 (Chống Overbooking):** Chọn khoảng ngày trùng với đơn mẫu `AUR-2026-101` (Phòng `201`) $\rightarrow$ Phòng `201` phải hiện *"Hết phòng ngày chọn"* và nút đặt bị khóa (`disabled`).
  - [ ] **TC03 (Đặt phòng & Hóa đơn):** Chọn 1 phòng trống $\rightarrow$ Điền form $\rightarrow$ Kiểm tra tiền thuế 10% cộng đúng $\rightarrow$ Bấm hoàn tất $\rightarrow$ Xuất hóa đơn có mã `AUR-2026-xxx`.
  - [ ] **TC04 (Lưu trữ):** Bấm F5 tải lại trang $\rightarrow$ Đơn vừa đặt vẫn còn trong bảng Lễ tân và phòng đó vẫn bị khóa ngày trùng.
  - [ ] **TC05 (Nghiệp vụ Lễ tân):** Vào *Bảng Điều Khiển Lễ Tân* $\rightarrow$ Bấm **Check-in** $\rightarrow$ Kiểm tra KPI *Công suất phòng* tăng lên; bấm **Hủy** 1 đơn $\rightarrow$ Quay lại Cổng khách thấy phòng đó trống trở lại.
  - [ ] **TC06 (Phục hồi dữ liệu Demo):** Bấm nút **Khôi phục dữ liệu mẫu** $\rightarrow$ Dữ liệu reset sạch sẽ về 4 đơn mẫu ban đầu.

---

## GIAI ĐOẠN 4: CHUYỂN NGỮ TIẾNG ANH & ĐÓNG BẢN BÁO CÁO PDF (Ngày 16 – Ngày 20)

**Mục tiêu:** Đồng bộ ngôn ngữ Tiếng Anh chuẩn học thuật (nếu lớp học bằng Tiếng Anh) và định dạng báo cáo chuyên nghiệp (0.5 điểm Format).

### Bước 4.1. Chuyển ngữ Giao diện Prototype sang Tiếng Anh
* **Phụ trách:** TV2 & TV3.
* **Cách làm:**
  - [ ] Tạo bản sao hoặc cập nhật các nhãn hiển thị trong `index.html` và `app.js` sang Tiếng Anh (*Search Available Rooms, Check-in, Check-out, Guest Portal, Front-Desk Dashboard, Invoice...*).
  - [ ] Chuyển đơn vị tiền tệ sang `USD` (hoặc giữ `VND` kèm ghi chú quy đổi thống nhất với bảng Ngân sách trong báo cáo).

### Bước 4.2. Chuyển ngữ & Biên tập Báo cáo PMP hoàn chỉnh
* **Phụ trách:** TV1 tổng hợp, TV2 trình bày Word/Google Docs, TV3 rà lỗi chính tả & số liệu.
* **Cấu trúc chuẩn của file `Final_Report.pdf`:**
  1. **Trang bìa (Cover Page):** Tên trường/khoa, Mã môn `INS3044`, Tên dự án, Tên + MSSV 3 thành viên, Giảng viên hướng dẫn.
  2. **Mục lục (Table of Contents):** Tự động cập nhật số trang.
  3. **Section 1: Project Overview & Scope** (Project Description, In/Out-Scope, SMART Objectives).
  4. **Section 2: Work Breakdown Structure** (Chèn ảnh `WBS_Diagram.png` + Bảng mô tả).
  5. **Section 3: Timeline & Milestones** (Bảng tóm tắt + Ảnh chụp Gantt Chart có Critical Path từ MS Project).
  6. **Section 4: Resource & Cost Management** (Cơ cấu nhóm, Ma trận RACI, Hạ tầng, Ngân sách + Biểu đồ `S-Curve`).
  7. **Section 5: Risk Management Plan** (Risk Heat Map + Bảng Risk Register 6 rủi ro).
  8. **Section 6: Communication & Collaboration** (Lịch họp, Kênh giao tiếp + **2 ảnh chụp Trello Board** + 1 mẫu Biên bản họp ngắn).
  9. **Section 7: System Prototype Overview** (Ảnh chụp 3 tính năng chính + Link/Hướng dẫn chạy `index.html`).
* **Kiểm tra cuối:** Cập nhật Trello lần 2 (chuyển các thẻ sang `Done`), chụp ảnh lần 2 dán vào Section 6, rồi xuất file `Final_Report.pdf`.

---

## GIAI ĐOẠN 5: LÀM SLIDE, DIỄN TẬP & ĐÓNG GÓI NỘP BÀI (Ngày 21 – Tuần 14)

**Mục tiêu:** Trình bày tự tin trong đúng 15 phút và nộp file `.ZIP` không thiếu bất kỳ thành phần nào.

### Bước 5.1. Thiết kế Slide Thuyết trình (12–14 slides)
* **Phụ trách:** TV2 thiết kế layout; TV1 & TV3 cung cấp nội dung tóm tắt.
* **Bố cục chuẩn theo thời lượng 15 phút:**
  - Slide 1–2 (1.5 phút): Giới thiệu nhóm, Project Description & Scope (In/Out-Scope).
  - Slide 3–4 (2 phút): SMART Objectives & Sơ đồ WBS 3 cấp.
  - Slide 5–6 (2 phút): Gantt Chart (chỉ rõ Đường găng) & Ma trận RACI + Ngân sách.
  - Slide 7–8 (2 phút): Risk Register (nhấn mạnh R1 Overbooking & R2 Scope Creep) + Minh chứng Trello.
  - Slide 9–10 (**5 phút - Live Demo**): Chạy trực tiếp `index.html` trên trình duyệt theo kịch bản: *Tìm ngày trùng (bị chặn) $\rightarrow$ Đặt phòng trống & xuất hóa đơn $\rightarrow$ Lễ tân Check-in & nhảy số KPI*.
  - Slide 11–12 (2.5 phút): **Management Challenges** (3 khó khăn quản lý thực tế) & Bài học kinh nghiệm.

### Bước 5.2. Diễn tập & Chuẩn bị Q&A
* **Phụ trách:** Cả 3 thành viên.
* **Việc cần làm:**
  - [ ] Chạy thử bấm giờ đúng **14–15 phút** (để chừa thời gian chuyển màn hình).
  - [ ] Bấm nút **"Khôi phục dữ liệu mẫu"** trước giờ lên trình bày để dữ liệu Demo luôn sạch đẹp.
  - [ ] Chuẩn bị sẵn kịch bản trả lời các câu hỏi hay gặp (về *Critical Path, cách tính Budget, cách chống Overbooking, và vì sao chọn HTML/LocalStorage*).

### Bước 5.3. Đóng gói & Nộp bài lên Microsoft Teams
* **Phụ trách:** TV1 đóng gói và nộp; TV2 & TV3 tải về giải nén kiểm tra chéo.
* **Cấu trúc thư mục bên trong file `GroupX_INS3044_FinalProject.zip`:**
  ```text
  GroupX_INS3044_FinalProject.zip
  ├── 1_Final_Report.pdf
  ├── 2_Schedule_MSProject.mpp
  ├── 2_Schedule_Gantt.pdf
  ├── 3_Prototype/
  │   ├── index.html
  │   ├── styles.css
  │   └── app.js
  └── 4_Presentation_Slides.pptx (hoặc .pdf)
  ```
* **Cảnh báo:** Giải nén file `.ZIP` ở một thư mục khác và bấm mở `3_Prototype/index.html` để chắc chắn chạy bình thường trước khi bấm Submit trên MS Teams!

---

## PHỤ LỤC A: DANH SÁCH 18 THẺ TRELLO MẪU (COPY DÁN VÀO BOARD)

| Cột gợi ý | Tên Thẻ (Card Title) | Nhãn (Label) | Phụ trách |
| :--- | :--- | :---: | :---: |
| Done / In Progress | 1. Chọn đề tài #11 & phân công vai trò 3 thành viên | Planning | TV1 |
| Done / In Progress | 2. Viết Project Description & chốt In/Out-Scope | Planning | TV1 |
| Done / In Progress | 3. Xây dựng 5 mục tiêu chuẩn SMART | Planning | TV1 |
| Done / In Progress | 4. Thiết kế WBS 3 cấp & vẽ sơ đồ cây WBS | Planning | TV1 |
| In Progress | 5. Lập bảng tiến độ & Critical Path trên MS Project | Planning | TV1 |
| In Progress | 6. Lập Ma trận RACI & dự toán Ngân sách (Cost Baseline) | Planning | TV1, TV3 |
| In Progress | 7. Vẽ biểu đồ S-Curve & Risk Heat Map | Planning | TV3, TV1 |
| In Progress | 8. Xác định 6 rủi ro trong Risk Register & phương án ứng phó | Planning | TV1 |
| In Progress | 9. Thiết kế luồng màn hình Khách hàng & Lễ tân | UI/UX | TV2 |
| Testing / Done | 10. Code HTML/CSS Cổng Khách hàng & Bộ lọc tìm phòng | Development | TV2 |
| Testing / Done | 11. Code Modal Đặt phòng & Giao diện Hóa đơn | Development | TV2 |
| Testing / Done | 12. Code Bảng Điều Khiển Lễ Tân & Sơ đồ phòng | Development | TV2 |
| Testing / Done | 13. Lập trình logic chống trùng lịch (Overbooking Guard) | Development | TV3 |
| Testing / Done | 14. Lập trình tính giá, thuế 10% & lưu LocalStorage | Development | TV3 |
| To Do / Testing | 15. Viết Test Cases & chạy kiểm thử 3 tính năng cốt lõi | QA/Testing | TV3 |
| To Do | 16. Chuyển ngữ Báo cáo & Prototype sang Tiếng Anh | Docs & Slides | Cả nhóm |
| To Do | 17. Biên tập Final Report PDF & chèn minh chứng Trello/MS Project | Docs & Slides | TV1, TV2 |
| To Do | 18. Thiết kế Slide, diễn tập 15 phút & đóng gói ZIP nộp Teams | Docs & Slides | Cả nhóm |
