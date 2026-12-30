# HƯỚNG DẪN ĐÓNG GÓI HỒ SƠ NỘP BÀI, ĐẨY GITHUB PAGES &amp; BẢO VỆ INS3044

Tài liệu này hướng dẫn từng bước cho nhóm **Kim Anh (`TV1`), Kim Ngân (`TV2`), Quỳnh Hương (`TV3`)** hoàn tất gói bài nộp **`.ZIP` trên Microsoft Teams (Hạn Tuần 14)** và xuất bản web Demo tĩnh lên **GitHub Pages** cho **Đề tài số 11 — Aurora Grand Hotel** (không cần cài đặt SQL).

---

## 1. ĐIỀN MSSV &amp; THÔNG TIN LỚP TRƯỚC KHI XUẤT PDF

Mở các file báo cáo sau và điền thông tin Trường/Khoa, Giảng viên và MSSV 3 bạn (tên **Kim Anh**, **Kim Ngân**, **Quỳnh Hương** đã được điền sẵn):
- [1_Final_Report_PMP_EN.html](file:///c:/it/docs/1_Final_Report_PMP_EN.html) (Bản Tiếng Anh nộp chính thức)
- [1_Bao_Cao_PMP_Hoan_Chinh_VI.html](file:///c:/it/docs/1_Bao_Cao_PMP_Hoan_Chinh_VI.html) (Bản Tiếng Việt đối chiếu)
- [Bao_Cao_PMP_Nhap_Hoan_Chinh_VI.md](file:///c:/it/docs/Bao_Cao_PMP_Nhap_Hoan_Chinh_VI.md) (Bản nháp học thuật VNU-IS chi tiết)

---

## 2. XUẤT 4 HẠNG MỤC THEO ĐÚNG YÊU CẦU `INS30344 - Final Project Information.pdf`

### Hạng mục 1: Báo cáo Cuối kỳ (`1_Final_Report.pdf`)
1. Mở [1_Final_Report_PMP_EN.html](file:///c:/it/docs/1_Final_Report_PMP_EN.html) (hoặc bản Tiếng Việt nếu lớp nộp Tiếng Việt) trên **Chrome / Edge**.
2. Nhấn **Print / Export PDF** (`Ctrl + P`), chọn **Save as PDF**, khổ **A4 Portrait**, nhớ bật **Background graphics** để giữ nguyên màu bảng và 5 sơ đồ SVG → Lưu thành `1_Final_Report.pdf`.

### Hạng mục 2: Lịch trình Dự án (`2_Schedule`)
- **File MS Project / ProjectLibre:** Nộp [2_Schedule_INS3044.xml](file:///c:/it/docs/2_Schedule_INS3044.xml) (có thể mở trên ProjectLibre hoặc MS Project để xuất thêm `2_Schedule.mpp` nếu cần).
- **Bản Gantt PDF (`2_Schedule.pdf`):** Mở [2_Schedule_Gantt_INS3044.html](file:///c:/it/docs/2_Schedule_Gantt_INS3044.html) → `Ctrl + P` (**A4 Landscape**, bật *Background graphics*) → Lưu thành `2_Schedule.pdf`.

### Hạng mục 3: Prototype Web Chức năng Không Cần SQL (`3_Prototype/`)
- Thư mục chạy ngay chỉ gồm 3 tệp tĩnh sạch sẽ:
  - [docs/3_Prototype/index.html](file:///c:/it/docs/3_Prototype/index.html)
  - [docs/3_Prototype/styles.css](file:///c:/it/docs/3_Prototype/styles.css)
  - [docs/3_Prototype/app.js](file:///c:/it/docs/3_Prototype/app.js)
- **Cách kiểm tra cho thầy:** Giải nén file `.ZIP` ra bất kỳ máy nào rồi **nhấp đúp `index.html`** là chạy thẳng trên Chrome/Edge với đầy đủ 3 chức năng cốt lõi (*Tìm phòng 4 hạng thời gian thực, Đặt &amp; Xuất hóa đơn &lt; 2 phút chống đặt trùng, Bảng Lễ tân Check-in/out &amp; Doanh thu*), **0% phụ thuộc SQL**.

### Hạng mục 4: Slide Thuyết trình 15 Phút (`4_Presentation_Slides.pdf`)
- Mở [4_Presentation_Slides_INS3044.html](file:///c:/it/docs/4_Presentation_Slides_INS3044.html) → Chọn ngôn ngữ thuyết trình (`English` hoặc `Tiếng Việt`) → Bấm **Export PDF** (`Ctrl + P`, **A4 Landscape**, bật *Background graphics*) → Lưu thành `4_Presentation_Slides.pdf`.
- Ảnh chụp Trello 18 thẻ (nếu cần chèn thêm): mở [trello_simulator.html](file:///c:/it/docs/trello_simulator.html), nhấn **Hide Control Bar** và chụp ảnh.

---

## 3. HƯỚNG DẪN ĐẨY WEB TĨNH LÊN GITHUB PAGES (LẤY LINK DEMO ONLINE CHO THẦY)

Vì Prototype mới nằm gọn trong `docs/3_Prototype/` (thuần HTML/CSS/JS, không cần SQL/Backend), bạn có thể đẩy thẳng lên GitHub Pages trong 3 bước:
1. Đưa toàn bộ thư mục `docs/` lên repository GitHub của nhóm (`main` branch).
2. Trên GitHub → Vào tab **Settings → Pages**.
3. Ở mục **Build and deployment → Source**, chọn **Deploy from a branch** → Chọn Branch **`main`** và thư mục **`/docs`** → Bấm **Save**.
4. Chờ ~1–2 phút, GitHub sẽ cấp link dạng:
   - `https://<ten-tai-khoan>.github.io/<ten-repo>/3_Prototype/` (Trang Prototype Demo 3 chức năng cho thầy bấm vào dùng thử trực tiếp!)
   - `https://<ten-tai-khoan>.github.io/<ten-repo>/4_Presentation_Slides_INS3044.html` (Slide thuyết trình chạy online!)

---

## 4. CẤU TRÚC FILE `.ZIP` NỘP MICROSOFT TEAMS (TUẦN 14)

```text
INS3044_GroupXX_Topic11_AuroraGrandHotel.zip
├── 1_Final_Report.pdf
├── 2_Schedule.pdf                  (kèm 2_Schedule_INS3044.xml / .mpp)
├── 3_Prototype/
│   ├── index.html
│   ├── styles.css
│   └── app.js
└── 4_Presentation_Slides.pdf       (kèm 4_Presentation_Slides_INS3044.html)
```
*(Ghi chú: Luôn giải nén file `.ZIP` sang một thư mục tạm khác rồi mở thử `3_Prototype/index.html` để chắc chắn mọi đường dẫn hoạt động 100% trước khi bấm Submit trên Microsoft Teams).*
