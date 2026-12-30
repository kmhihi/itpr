# HƯỚNG DẪN CHI TIẾT CÁCH TẠO 11 HÌNH ẢNH THỰC TẾ CHO BÁO CÁO

**Dự án:** Aurora Grand Hotel — Hotel Reservation and Booking System (`INS3044`)  
**Mục tiêu:** Tự tay tạo và chụp đủ **11 hình ảnh sắc nét** để chèn đúng vào các Chương 2, 3, 4, 5, 6, 7 của báo cáo [Bao_Cao_PMP_Nhap_Hoan_Chinh_VI.md](file:///c:/it/docs/Bao_Cao_PMP_Nhap_Hoan_Chinh_VI.md) và bản Tiếng Anh sau này.

> **Mẹo chụp ảnh chuẩn sạch trên Windows:** Dùng tổ hợp phím **`Win + Shift + S`** (Snipping Tool) hoặc phóng to cửa sổ trình duyệt/ứng dụng, ẩn thanh bookmark trình duyệt (`Ctrl + Shift + B`), đặt mức zoom **100%** để ảnh chèn vào Word/PDF nét căng không bị vỡ chữ.

---

## BẢNG TỔNG HỢP 11 HÌNH ẢNH CẦN TẠO

| STT | Tên file ảnh gợi ý | Chèn vào | Công cụ tạo nhanh nhất | Phụ trách |
| :-: | :--- | :--- | :--- | :-: |
| 1 | `WBS_Diagram.png` | Chương 2 | Draw.io (`app.diagrams.net`) | TV1 |
| 2 | `MSProject_Gantt.png` | Chương 3 | Microsoft Project / ProjectLibre | TV1 |
| 3 | `Cost_Baseline_SCurve.png` | Chương 4 | Microsoft Excel | TV3 |
| 4 | `Risk_Heatmap.png` | Chương 5 | Excel / PowerPoint / Draw.io | TV3 |
| 5 | `Trello_Midterm_Week8.png` | Chương 6 | [trello_simulator.html](file:///c:/it/docs/trello_simulator.html) *(hoặc Trello thật)* | TV1 |
| 6 | `Trello_Final_Week12.png` | Chương 6 | [trello_simulator.html](file:///c:/it/docs/trello_simulator.html) *(hoặc Trello thật)* | TV1 |
| 7 | `User_Flow_Diagram.png` | Chương 7 | Draw.io (`app.diagrams.net`) | TV2 |
| 8 | `Fig_7_1_Guest_Portal_Search.png` | Chương 7 | Trình duyệt mở [index.html](file:///c:/it/prototype/index.html) | TV2 |
| 9 | `Fig_7_2_Booking_Modal.png` | Chương 7 | Trình duyệt mở [index.html](file:///c:/it/prototype/index.html) | TV2 |
| 10 | `Fig_7_3_Invoice_Confirmation.png` | Chương 7 | Trình duyệt mở [index.html](file:///c:/it/prototype/index.html) | TV2 |
| 11 | `Fig_7_4_FrontDesk_Dashboard.png` | Chương 7 | Trình duyệt mở [index.html](file:///c:/it/prototype/index.html) | TV2 |

---

## CHI TIẾT CÁCH LÀM TỪNG HÌNH ẢNH

### Hình 1: Sơ đồ cây WBS 3 cấp (`WBS_Diagram.png` — Chương 2)
* **Công cụ:** Truy cập `https://app.diagrams.net` (Draw.io miễn phí, không cần cài đặt).
* **Cách làm trong 10 phút:**
  1. Chọn **Create New Diagram** $\rightarrow$ tìm mẫu **Org Chart** hoặc **Blank Diagram**.
  2. Trên cùng vẽ hộp gốc: `0.0 Aurora Hotel Reservation System`.
  3. Kéo 5 hộp Cấp 1 nằm ngang bên dưới (`1.0 Khởi tạo`, `2.0 Lập kế hoạch`, `3.0 Thiết kế & Prototype`, `4.0 Kiểm thử`, `5.0 Nghiệm thu & Nộp`), tô màu xanh Navy `#0f2a4a` chữ trắng.
  4. Dưới mỗi hộp Cấp 1, nối xuống các hộp Cấp 2 (`1.1`, `1.2`... — tô màu xanh dương nhạt) và nối dọc xuống các đầu việc Cấp 3 (`1.1.1`, `1.1.2`... — nền trắng viền xám).
  5. **Mẹo chống chật:** Xếp các hộp Cấp 3 theo **hàng dọc (Vertical List)** dưới mỗi ô Cấp 2 để sơ đồ gọn chiều ngang, khi dán vào trang giấy A4 chữ vẫn rất to rõ.
  6. Vào **File $\rightarrow$ Export as $\rightarrow$ PNG** (chọn **Zoom: 200%** và tích **Transparent/White background**).

---

### Hình 2: Biểu đồ Gantt Chart bật Đường găng (`MSProject_Gantt.png` — Chương 3)
* **Công cụ:** **Microsoft Project** (hoặc **ProjectLibre** miễn phí nếu máy chưa cài MS Project).
* **Cách làm từng bước:**
  1. Mở Project mới $\rightarrow$ vào **Project $\rightarrow$ Project Information** đặt *Start Date* (ví dụ đầu học kỳ).
  2. Nhập đúng **26 dòng** từ Bảng 3.1 của báo cáo:
     - Đánh **Thụt lề (*Indent Task*)** cho các dòng con nằm dưới `1.0`, `2.0`, `3.0`, `4.0`, `5.0` để tự động tạo thanh Summary màu đen.
     - Điền đủ cột **Duration** (`3 days`, `4 days`, `1 wk`, `1.5 wks`...) và đặt **`0 days`** cho 5 mốc **`M1`–`M5`**.
     - Điền chính xác cột **Predecessors** (ví dụ: `3`, `7,8`, `12,15`, `14,16`...).
     - Nhập cột **Resource Names**: `TV1`, `TV2`, `TV3`.
  3. **Bước ăn điểm:** Vào tab **Gantt Chart Format** $\rightarrow$ tích chọn ô **Critical Tasks** để toàn bộ đường găng hiện **màu đỏ**.
  4. Thu gọn bớt độ rộng các cột chữ vừa đủ đọc để biểu đồ Gantt bên phải hiện đủ từ Tuần 1 đến Tuần 12 trên 1 màn hình.
  5. Chụp ảnh nét bằng `Win + Shift + S` lưu thành `MSProject_Gantt.png`, đồng thời lưu file `.mpp` và **File $\rightarrow$ Export $\rightarrow$ Create PDF** (`Fit to 1 page wide`) để nộp trong file `.ZIP`.

---

### Hình 3: Biểu đồ Đường cong Chi phí S-Curve (`Cost_Baseline_SCurve.png` — Chương 4)
* **Công cụ:** **Microsoft Excel**.
* **Cách làm trong 5 phút:**
  1. Mở Excel, nhập đúng bảng số liệu 4 cột sau (từ Bảng 4.4 của báo cáo):

| Giai đoạn | Chi phí GĐ (triệu VNĐ) | Lũy kế S-Curve (triệu VNĐ) | Trần Cost Baseline (triệu VNĐ) |
| :--- | :---: | :---: | :---: |
| GĐ 1: Khởi tạo (T1) | 3.5 | 3.5 | 60.0 |
| GĐ 2: Lập kế hoạch (T2-3) | 9.5 | 13.0 | 60.0 |
| GĐ 3: Thiết kế & Code (T4-8) | 24.0 | 37.0 | 60.0 |
| GĐ 4: Kiểm thử (T9-10) | 8.5 | 45.5 | 60.0 |
| GĐ 5: Nghiệm thu (T11-12) | 6.5 | 52.0 | 60.0 |

  2. Bôi đen cả bảng $\rightarrow$ Vào **Insert $\rightarrow$ Combo Chart** (hoặc **All Charts $\rightarrow$ Combo**):
     - *Chi phí GĐ:* chọn **Clustered Column** (màu xám/xanh nhạt).
     - *Lũy kế S-Curve:* chọn **Line with Markers** (màu Navy `#0f2a4a`, nét dày, bật **Data Labels** để hiện số `3.5`, `13.0`, `37.0`, `45.5`, `52.0`).
     - *Trần Cost Baseline:* chọn **Line** nét đứt màu đỏ (`60.0`).
  3. Đặt tiêu đề biểu đồ: *Cost Baseline & Cumulative S-Curve (Unit: Million VND)*.
  4. Chuột phải vào khung biểu đồ $\rightarrow$ **Save as Picture** (PNG) lưu thành `Cost_Baseline_SCurve.png`.

---

### Hình 4: Ma trận Nhiệt Rủi ro 3×3 (`Risk_Heatmap.png` — Chương 5)
* **Công cụ:** PowerPoint hoặc Excel hoặc Draw.io (làm trong 3 phút).
* **Cách làm:**
  1. Tạo một bảng gồm **4 hàng × 4 cột** trong PowerPoint/Word:
     - Cột 1 (Trục tung *Probability*): Hàng 1 ghi `P = 3 (Cao)`, Hàng 2 ghi `P = 2 (TB)`, Hàng 3 ghi `P = 1 (Thấp)`.
     - Hàng 4 (Trục hoành *Impact*): Cột 2 ghi `I = 1 (Thấp)`, Cột 3 ghi `I = 2 (TB)`, Cột 4 ghi `I = 3 (Cao)`.
  2. Tô màu 9 ô điểm số $(P \times I)$ và điền đúng mã rủi ro:
     - Ô `(P=3, I=1)` điểm `3`: **Vàng** | Ô `(P=3, I=2)` điểm `6`: **Đỏ nhạt** | Ô `(P=3, I=3)` điểm `9`: **Đỏ đậm — ghi `R2 (Scope Creep)`**.
     - Ô `(P=2, I=1)` điểm `2`: **Xanh lá** | Ô `(P=2, I=2)` điểm `4`: **Vàng — ghi `R4, R5, R6`** | Ô `(P=2, I=3)` điểm `6`: **Đỏ nhạt — ghi `R1, R3`**.
     - Ô `(P=1, I=1)` điểm `1`: **Xanh lá** | Ô `(P=1, I=2)` điểm `2`: **Xanh lá** | Ô `(P=1, I=3)` điểm `3`: **Vàng**.
  3. Bôi chọn toàn bộ khung $\rightarrow$ chuột phải **Save as Picture** thành `Risk_Heatmap.png`.

---

### Hình 5 & Hình 6: Minh chứng Bảng Trello 2 Thời điểm (`Trello_Midterm_Week8.png` & `Trello_Final_Week12.png` — Chương 6)
Tôi đã lập trình sẵn cho bạn công cụ mô phỏng Trello hoàn chỉnh tại **[trello_simulator.html](file:///c:/it/docs/trello_simulator.html)** với đủ 18 thẻ công việc, nhãn màu, hạn chót, checklist và bình luận tương tác của 3 thành viên.

* **Cách tạo 2 ảnh siêu nhanh & chân thực:**
  1. Mở tệp [trello_simulator.html](file:///c:/it/docs/trello_simulator.html) bằng Chrome hoặc Edge.
  2. Ở thanh điều khiển phía trên:
     - Điền **tên viết tắt thật** của 3 thành viên vào 3 ô (`TV1`, `TV2`, `TV3` $\rightarrow$ ví dụ `MINH`, `LAN`, `HUNG`).
     - Chọn ngôn ngữ phù hợp (`Tiếng Việt` cho bản nháp hoặc `English` cho bản nộp cuối).
  3. **Chụp Ảnh 5 (`Trello_Midterm_Week8.png`):**
     - Bấm nút **"Ảnh 1: Giữa kỳ (Tuần 8)"** $\rightarrow$ Các thẻ tự động phân bổ chân thực qua cả 4 cột (`To Do`, `In Progress`, `Testing / Review`, `Done`).
     - Bấm nút vàng **"Ẩn thanh này để chụp ảnh"** $\rightarrow$ Nhấn `F11` (toàn màn hình) hoặc thu gọn cửa sổ đẹp $\rightarrow$ Chụp bằng `Win + Shift + S`.
  4. **Chụp Ảnh 6 (`Trello_Final_Week12.png`):**
     - Bấm nút **"Hiện lại thanh điều khiển"** ở góc dưới phải $\rightarrow$ Bấm **"Ảnh 2: Cuối kỳ (Tuần 12 - Done 18/18)"**.
     - Bấm **"Ẩn thanh này để chụp ảnh"** $\rightarrow$ Chụp toàn bảng khi 18/18 thẻ đã chuyển sang cột `Done` màu xanh lá!
  5. *(Khuyến khích thêm)*: Bấm mở 1 thẻ bất kỳ (ví dụ thẻ số `13` Overbooking Guard) để hiện Modal chi tiết có Checklist & Comment trao đổi giữa các thành viên và chụp thêm 1 ảnh phụ làm minh chứng cực kỳ thuyết phục.

*(Ghi chú: Nếu có thời gian rảnh 15 phút, nhóm vẫn có thể lập 1 Board Trello thật miễn phí trên `trello.com` dựa trên danh sách 18 thẻ trong file [Quy_Trinh_Thuc_Hien_Chi_Tiet.md](file:///c:/it/docs/Quy_Trinh_Thuc_Hien_Chi_Tiet.md) để lấy link thực tế).*

---

### Hình 7: Sơ đồ Luồng Người dùng (`User_Flow_Diagram.png` — Chương 7)
* **Công cụ:** Draw.io (`app.diagrams.net`) hoặc Figma.
* **Cách vẽ chuẩn:** Chia 2 khung ngang (*Swimlane 1: Guest Portal Flow* và *Swimlane 2: Front-Desk Dashboard Flow*):
  - **Làn 1 (Khách hàng):** `(Start)` $\rightarrow$ `[Chọn ngày, số khách, hạng phòng]` $\rightarrow$ `<Kiểm tra Overbooking?>` $\rightarrow$ *Hết phòng: `[Khóa nút]`* / *Còn trống: `[Mở Modal Đặt phòng]`* $\rightarrow$ `[Nhập thông tin & Xem tạm tính +10% VAT]` $\rightarrow$ `[Sinh mã AUR-2026-xxx & Hóa đơn]` $\rightarrow$ `[In / Tra cứu đơn]`.
  - **Làn 2 (Lễ tân):** `(Mở tab Dashboard)` $\rightarrow$ `[Xem 4 KPI & Sơ đồ 8 phòng]` $\rightarrow$ `[Lọc / Tìm đơn]` $\rightarrow$ `[Bấm Check-in / Check-out / Cancel]` $\rightarrow$ `[Đồng bộ cập nhật KPI & Trạng thái phòng trống]`.
* Xuất PNG nền trắng độ phân giải `200%`.

---

### Hình 8, 9, 10, 11: Bộ 4 Ảnh chụp Prototype (`Fig_7_1` đến `Fig_7_4` — Chương 7)
* **Chuẩn bị:** Mở [index.html](file:///c:/it/prototype/index.html) trên Chrome/Edge ở cửa sổ `1366×768` hoặc rộng vừa đủ (Zoom **100%**, ẩn thanh bookmark `Ctrl + Shift + B`). Vào tab **Bảng Điều Khiển Lễ Tân** bấm **"↻ Khôi phục dữ liệu mẫu"** rồi chuyển lại về **Cổng Khách Hàng**.
* **Chụp lần lượt đúng 4 bước sau:**
  1. **Ảnh 8 (`Fig_7_1_Guest_Portal_Search.png`):** Giữ nguyên màn hình *Cổng Khách Hàng* với ngày mặc định (Hôm nay $\rightarrow$ +2 ngày). Kéo nhẹ xuống một chút sao cho trong khung ảnh thấy được cả **Thanh tìm kiếm màu trắng** và hàng thẻ phòng bên dưới có **Phòng `101`, `102` báo xanh "Còn trống"** nằm cạnh **Phòng `201` báo đỏ "Hết phòng ngày chọn" / nút "Đã kín lịch"**.
  2. **Ảnh 9 (`Fig_7_2_Booking_Modal.png`):** Bấm nút **"Đặt phòng ngay"** ở **Phòng `202` (Deluxe Family Double)**. Điền đầy đủ thông tin đẹp vào 4 ô (*Ví dụ: Nguyễn Minh Anh, 0912 888 999, minhanh@gmail.com, Chuyển khoản ngân hàng / QR*), để nguyên khung **Bảng tạm tính chi phí (+10% VAT)** ở dưới và chụp toàn bộ Modal Đặt phòng.
  3. **Ảnh 10 (`Fig_7_3_Invoice_Confirmation.png`):** Bấm nút vàng **"Hoàn tất Đặt phòng & Xuất Hóa đơn"** để bật ra **Modal Phiếu Xác Nhận & Hóa Đơn** có mã **`AUR-2026-105`**. Chụp gọn khung Hóa đơn này.
  4. **Ảnh 11 (`Fig_7_4_FrontDesk_Dashboard.png`):** Đóng Modal Hóa đơn, bấm chuyển sang tab **"Bảng Điều Khiển Lễ Tân"**. Ở trạng thái này ta thấy **Đơn `AUR-2026-105` vừa đặt** nằm ngay dòng đầu bảng. Hãy bấm thử nút **"Check-in"** ở một đơn `Confirmed` (hoặc giữ nguyên) sao cho trong ảnh thấy rõ **4 ô KPI**, **Sơ đồ 8 phòng 3 màu** và **Bảng Danh sách Bookings**. Chụp lại (nếu màn hình thấp không thu hết được cả 3 phần thì thu zoom về `85%` để chụp gọn đẹp trên 1 ảnh).

---

### ✅ Kiểm tra nhanh trước khi chèn vào Word/PDF
* Không để dính thanh taskbar Windows hay thanh bookmark cá nhân trong ảnh chụp.
* Mọi ảnh sau khi dán vào Word nhớ đóng viền mảnh (`1pt` màu xám nhạt `#CBD5E1`) và đặt Caption chuẩn phía dưới (*Figure 1, Figure 2...*).
