# KẾ HOẠCH QUẢN LÝ DỰ ÁN (PMP) — BẢN NHÁP TIẾNG VIỆT (PHẦN 2)

*(Tiếp theo Phần 1 — Bao gồm các mục 3, 4, 5, 6 và nội dung Thách thức Quản lý phục vụ thuyết trình)*

---

## 3. Timeline and Milestones (Tiến độ & Các cột mốc — 1.0 điểm)

Tổng thời gian dự án giả định kéo dài **12 tuần** (từ Tuần 1 đến hết Tuần 12 để kịp rà soát và nộp vào Tuần 14). Bảng dưới đây được thiết kế sẵn cột **Predecessors (Phụ thuộc)** để bạn nhập trực tiếp vào **Microsoft Project**.

### 3.1. Bảng Tiến độ chi tiết (Schedule Table)

| ID | Mã WBS | Tên công việc (Task Name) | Thời lượng | Bắt đầu | Kết thúc | Phụ thuộc (Predecessor) | Phụ trách |
| :---: | :---: | :--- | :---: | :---: | :---: | :---: | :---: |
| **1** | **1.0** | **Giai đoạn 1: Khởi tạo Dự án** | **1 tuần** | **Tuần 1** | **Tuần 1** | — | **TV1** |
| 2 | 1.1 | Nghiên cứu đề bài, chốt đề tài Khách sạn & lập nhóm 3 người | 3 ngày | Tuần 1 | Tuần 1 | — | Cả nhóm |
| 3 | 1.2 | Xác định In/Out-Scope & Mục tiêu SMART | 4 ngày | Tuần 1 | Tuần 1 | 2 | TV1 |
| **4** | **M1** | **Milestone 1: Phê duyệt Điều lệ & Phạm vi Dự án (Scope Sign-off)** | **0 ngày** | **Cuối Tuần 1** | **Cuối Tuần 1** | **3** | **Cả nhóm** |
| **5** | **2.0** | **Giai đoạn 2: Lập Kế hoạch Dự án** | **2 tuần** | **Tuần 2** | **Tuần 3** | **4** | **TV1** |
| 6 | 2.1 | Phân rã WBS (3 cấp) & lập Gantt Chart trên MS Project | 5 ngày | Tuần 2 | Tuần 2 | 4 | TV1 |
| 7 | 2.2 | Xây dựng Ma trận RACI, hạ tầng & Ngân sách (Cost Baseline) | 4 ngày | Tuần 2 | Tuần 3 | 6 | TV1, TV3 |
| 8 | 2.3 | Lập Risk Register, Kế hoạch giao tiếp & tạo bảng Trello/Jira | 5 ngày | Tuần 3 | Tuần 3 | 6 | TV1, TV2 |
| **9** | **M2** | **Milestone 2: Hoàn tất Kế hoạch Quản lý Dự án (PMP Baseline Approved)** | **0 ngày** | **Cuối Tuần 3** | **Cuối Tuần 3** | **7, 8** | **Cả nhóm** |
| **10** | **3.0** | **Giai đoạn 3: Thiết kế & Xây dựng Prototype** | **5 tuần** | **Tuần 4** | **Tuần 8** | **9** | **TV2, TV3** |
| 11 | 3.1 | Thiết kế User Flow & Wireframe cho Khách hàng & Lễ tân | 1 tuần | Tuần 4 | Tuần 4 | 9 | TV2, TV1 |
| 12 | 3.2.1 | Code giao diện Trang chủ, Bộ lọc tìm kiếm & Danh sách phòng | 1.5 tuần | Tuần 5 | Tuần 6 | 11 | TV2 |
| 13 | 3.2.2 | Code Modal Đặt phòng & Hóa đơn xác nhận | 1 tuần | Tuần 6 | Tuần 7 | 12 | TV2 |
| 14 | 3.2.3 | Code Dashboard Lễ tân (Quản lý phòng & Check-in/out) | 1.5 tuần | Tuần 7 | Tuần 8 | 13 | TV2 |
| 15 | 3.3.1 | Thiết lập dữ liệu mẫu phòng & LocalStorage | 0.5 tuần | Tuần 5 | Tuần 5 | 11 | TV3 |
| 16 | 3.3.2 | Lập trình logic tìm phòng trống, tính tiền & xuất mã Booking | 1.5 tuần | Tuần 6 | Tuần 7 | 12, 15 | TV3 |
| 17 | 3.3.3 | Lập trình logic Lễ tân (Check-in, Check-out, Hủy & Thống kê) | 1.5 tuần | Tuần 7 | Tuần 8 | 14, 16 | TV3 |
| **18** | **M3** | **Milestone 3: Hoàn thành Bản mẫu chức năng (Prototype Code Freeze)** | **0 ngày** | **Cuối Tuần 8** | **Cuối Tuần 8** | **17** | **TV2, TV3** |
| **19** | **4.0** | **Giai đoạn 4: Kiểm thử & Tối ưu** | **2 tuần** | **Tuần 9** | **Tuần 10** | **18** | **TV3** |
| 20 | 4.1 | Viết Test Cases & thực hiện kiểm thử chéo 3 tính năng cốt lõi | 1 tuần | Tuần 9 | Tuần 9 | 18 | TV3, TV1 |
| 21 | 4.2 | Sửa lỗi logic/UI & kiểm thử hồi quy (Regression Test) | 1 tuần | Tuần 10 | Tuần 10 | 20 | TV2, TV3 |
| **22** | **M4** | **Milestone 4: Prototype đạt chuẩn không lỗi nghiêm trọng (QA Passed)** | **0 ngày** | **Cuối Tuần 10** | **Cuối Tuần 10** | **21** | **TV3** |
| **23** | **5.0** | **Giai đoạn 5: Nghiệm thu, Dịch thuật & Thuyết trình** | **2 tuần** | **Tuần 11** | **Tuần 12** | **22** | **Cả nhóm** |
| 24 | 5.1 | Tổng hợp báo cáo PMP, chụp ảnh Trello/MS Project, dịch sang Tiếng Anh & xuất PDF | 1 tuần | Tuần 11 | Tuần 11 | 22 | TV1, TV2 |
| 25 | 5.2 | Thiết kế Slide, diễn tập thuyết trình 15 phút & đóng gói ZIP nộp Teams | 1 tuần | Tuần 12 | Tuần 12 | 24 | Cả nhóm |
| **26** | **M5** | **Milestone 5: Nộp bài hoàn chỉnh lên Microsoft Teams (Final Submission)** | **0 ngày** | **Cuối Tuần 12** | **Cuối Tuần 12** | **25** | **Cả nhóm** |

*(Lưu ý: Trên MS Project, dòng Milestone đặt Duration = `0 days` để tự động hiển thị hình thoi cột mốc ◆).*

---

## 4. Resource Management Plan (Kế hoạch Quản lý Nguồn lực — 2.0 điểm)

### 4.1. Nhân sự & Ma trận Trách nhiệm (RACI Matrix)
Quy ước chữ cái:
* **R (Responsible):** Người trực tiếp thực hiện công việc.
* **A (Accountable):** Người chịu trách nhiệm cuối cùng / phê duyệt kết quả (mỗi hàng chỉ có 1 chữ A).
* **C (Consulted):** Người được tham vấn ý kiến chuyên môn.
* **I (Informed):** Người được thông báo về tiến độ/kết quả.

| Mã WBS | Hạng mục công việc | TV1 (PM / BA) | TV2 (UI/UX & FE) | TV3 (JS Logic & QA) |
| :---: | :--- | :---: | :---: | :---: |
| 1.1 | Chốt đề tài & phân chia vai trò nhóm | **A / R** | **C** | **C** |
| 1.2 | Xác định In/Out-Scope & Mục tiêu SMART | **A / R** | **C** | **I** |
| 2.1 | Xây dựng WBS & Gantt Chart (MS Project) | **A / R** | **I** | **I** |
| 2.2 | Lập Ma trận RACI & Ngân sách (Cost Baseline) | **A / R** | **I** | **C** |
| 2.3 | Lập Risk Register & Thiết lập Trello/Jira | **A / R** | **C** | **C** |
| 3.1 | Thiết kế User Flow & Wireframe giao diện | **C** | **A / R** | **I** |
| 3.2 | Lập trình Giao diện HTML/CSS (Client & Admin) | **I** | **A / R** | **C** |
| 3.3 | Lập trình Logic JS (Tìm phòng, Giá, Check-in/out) | **I** | **C** | **A / R** |
| 4.1 | Viết Test Cases & Kiểm thử chức năng | **C** | **I** | **A / R** |
| 4.2 | Sửa lỗi (Bug fixing) & tối ưu Responsive | **I** | **R** | **A / R** |
| 5.1 | Tổng hợp báo cáo PMP, minh chứng & dịch Tiếng Anh | **A / R** | **R** | **C** |
| 5.2 | Thiết kế Slide, diễn tập & nộp file ZIP | **A** | **R** | **R** |

---

### 4.2. Yêu cầu Vật tư & Hạ tầng (Materials & Infrastructure)

| Nhóm tài nguyên | Chi tiết cụ thể | Số lượng | Mục đích sử dụng |
| :--- | :--- | :---: | :--- |
| **Phần cứng** | Laptop cá nhân (RAM $\ge$ 8GB, CPU i5/Ryzen 5 trở lên) | 3 máy | Lập trình, soạn thảo tài liệu, chạy MS Project & trình chiếu demo |
| **Phần mềm Lập kế hoạch** | Microsoft Project (hoặc ProjectLibre/GanttProject) | 1 bản quyền | Lập tiến độ Gantt Chart, đường găng (Critical Path), xuất file `.mpp`/`.pdf` |
| **Quản lý công việc** | Trello hoặc Jira Cloud (Gói Free) + MS Teams / Zalo | 1 không gian | Theo dõi task theo Kanban, họp nhóm trực tuyến, lưu trữ file |
| **Công cụ Thiết kế & Code** | VS Code, Git/GitHub, Figma (Free), Trình duyệt Chrome/Edge | 3 bộ | Thiết kế wireframe, lập trình HTML/CSS/JS, quản lý phiên bản mã nguồn |
| **Soạn thảo & Báo cáo** | Google Docs / Microsoft Word + PowerPoint / Canva | 1 bộ | Soạn thảo báo cáo PMP chuẩn PDF và Slide thuyết trình |

---

### 4.3. Dự toán Ngân sách & Đường cơ sở Chi phí (Budget & Cost Baseline)

*(Lưu ý: Trong đồ án mô phỏng PMO, ta lập bảng dự toán chi phí quy đổi theo đơn giá nhân công sinh viên/junior thực tế để thể hiện năng lực quản trị tài chính dự án).*

#### A. Chi tiết Dự toán Ngân sách (Total Project Budget)

| Hạng mục chi phí | Đơn vị tính | Số lượng | Đơn giá (VNĐ) | Thành tiền (VNĐ) | Ghi chú |
| :--- | :---: | :---: | :---: | :---: | :--- |
| **1. Chi phí Nhân sự (Labor Cost)** | | | | **46.800.000** | |
| - TV1: Project Manager / BA (12 tuần × 10 giờ/tuần) | Giờ | 120 | 150.000 | 18.000.000 | Lập kế hoạch, quản lý, báo cáo |
| - TV2: UI/UX & Frontend Dev (12 tuần × 10 giờ/tuần) | Giờ | 120 | 120.000 | 14.400.000 | Thiết kế & code HTML/CSS |
| - TV3: JS Logic Dev & QA (12 tuần × 10 giờ/tuần) | Giờ | 120 | 120.000 | 14.400.000 | Logic nghiệp vụ & kiểm thử |
| **2. Chi phí Công cụ & Hạ tầng (Tools & Infra)** | | | | **4.200.000** | |
| - Thuê tên miền & Hosting tĩnh demo (tùy chọn) / Internet | Gói | 3 tháng | 400.000 | 1.200.000 | Chi phí mạng & lưu trữ dự phòng |
| - Bản quyền công cụ văn phòng/PM (MS Project/Office giả định) | Gói | 3 người | 1.000.000 | 3.000.000 | Chi phí phần mềm bản quyền |
| **3. Chi phí Khác (In ấn, Họp nhóm)** | Lượt | 1 | 1.000.000 | **1.000.000** | Di chuyển họp trực tiếp, tài liệu |
| **Tổng chi phí ước tính (Estimated Cost)** | | | | **52.000.000** | |
| **4. Quỹ Dự phòng Rủi ro (Contingency Reserve ~15%)** | | | | **8.000.000** | Dùng khi phát sinh lỗi/trễ tiến độ |
| **TỔNG NGÂN SÁCH PHÊ DUYỆT (Cost Baseline)** | | | | **60.000.000** | **Khớp với Mục tiêu SMART #4** |

#### B. Đường cơ sở Chi phí theo Giai đoạn (Cost Baseline — Phân bổ S-Curve)
* Giai đoạn 1 (Khởi tạo — Tuần 1): **3.500.000 VNĐ** (Lũy kế: 3.5M)
* Giai đoạn 2 (Lập kế hoạch — Tuần 2–3): **9.500.000 VNĐ** (Lũy kế: 13.0M)
* Giai đoạn 3 (Thiết kế & Code — Tuần 4–8): **24.000.000 VNĐ** (Lũy kế: 37.0M)
* Giai đoạn 4 (Kiểm thử & Sửa lỗi — Tuần 9–10): **8.500.000 VNĐ** (Lũy kế: 45.5M)
* Giai đoạn 5 (Nghiệm thu & Trình bày — Tuần 11–12): **6.500.000 VNĐ** (Lũy kế: 52.0M + 8.0M dự phòng = 60.0M)

---

## 5. Risk Management Plan (Kế hoạch Quản lý Rủi ro — 1.0 điểm)

Thang đo đánh giá:
* **Xác suất (Probability):** Thấp (1), Trung bình (2), Cao (3).
* **Mức tác động (Impact):** Thấp (1), Trung bình (2), Cao (3).
* **Điểm rủi ro (Risk Score = P × I):** $\ge 6$ (Cao - Đỏ), $3–4$ (Trung bình - Vàng), $1–2$ (Thấp - Xanh).

### Bảng Đăng ký Rủi ro (Risk Register — 6 rủi ro tiêu biểu)

| ID | Mô tả Rủi ro | Loại rủi ro | P | I | Điểm (P×I) | Biện pháp Phòng ngừa (Mitigation) | Kế hoạch Ứng phó (Contingency) | Người phụ trách |
| :---: | :--- | :--- | :---: | :---: | :---: | :--- | :--- | :---: |
| **R1** | **Trùng lịch đặt phòng (Overbooking):** Hai đơn đặt cùng một phòng trong cùng khoảng ngày do kiểm tra logic ngày sai. | Kỹ thuật / Nghiệp vụ | 2 | 3 | **6 (Cao)** | Viết hàm kiểm tra giao nhau giữa hai khoảng ngày `(CheckIn < ExistingOut && CheckOut > ExistingIn)` và khóa chọn phòng đang bận. | Hiển thị cảnh báo ngay trên giao diện và đề xuất phòng tương đương còn trống cho khách. | TV3 |
| **R2** | **Phình to phạm vi (Scope Creep):** Nhóm muốn thêm nhiều tính năng phức tạp (thanh toán thật, đa ngôn ngữ) gây vỡ tiến độ. | Phạm vi | 3 | 3 | **9 (Cao)** | Ký chốt danh sách *In-Scope / Out-of-Scope* từ Tuần 1; mọi thay đổi phải được PM duyệt. | Đóng băng tính năng mới từ Tuần 8 (Code Freeze), ưu tiên hoàn thiện 3 tính năng cốt lõi trước. | TV1 |
| **R3** | **Trễ tiến độ ở giai đoạn Code/Kiểm thử** do thành viên trùng lịch thi hoặc ốm. | Tiến độ / Nhân sự | 2 | 3 | **6 (Cao)** | Đặt buffer (thời gian đệm) 1 tuần giữa lúc xong (Tuần 12) và hạn nộp (Tuần 14); kiểm tra tiến độ hàng tuần trên Trello. | Thành viên còn lại (PM/TV2) hỗ trợ chia sẻ bớt task nhẹ hoặc cắt giảm các hiệu ứng UI phụ. | TV1 |
| **R4** | **Mất dữ liệu trình duyệt (`localStorage`)** khi đổi trình duyệt hoặc xóa cache ngay trước buổi demo. | Kỹ thuật | 2 | 2 | **4 (TB)** | Code sẵn hàm `initSampleData()` tự động nạp lại 6–8 phòng mẫu và 3–4 đơn đặt mẫu nếu bộ nhớ trống. | Có nút **"Reset Dữ liệu Mẫu"** ẩn/nhanh trên Dashboard Lễ tân để khôi phục dữ liệu demo trong 1 giây. | TV3 |
| **R5** | **Lỗi hiển thị giao diện (Broken UI)** khi chiếu lên màn hình máy chiếu độ phân giải thấp ở lớp học. | Giao diện | 2 | 2 | **4 (TB)** | Thiết kế giao diện Responsive bằng CSS Flexbox/Grid, test thử ở các kích thước màn hình `1280px` và `1366px`. | Chỉnh tỷ lệ zoom trình duyệt (80–90%) hoặc chuẩn bị sẵn video quay màn hình demo dự phòng. | TV2 |
| **R6** | **Xung đột code (Git Merge Conflict)** hoặc sai lệch thông tin giữa bản Tiếng Việt và Tiếng Anh. | Giao tiếp / Quy trình | 2 | 2 | **4 (TB)** | Quy ước phân chia file rõ ràng (HTML tách riêng theo section, JS theo module) và review chéo trước khi gộp bài. | Lưu bản sao dự phòng hàng tuần trên Google Drive; dành trọn Tuần 11 để thống nhất thuật ngữ Anh-Việt. | Cả nhóm |

---

## 6. Communication & Collaboration Plan (Kế hoạch Giao tiếp & Hợp tác — 1.0 điểm)

### 6.1. Kênh giao tiếp & Lịch họp nhóm

| Kênh / Hình thức | Tần suất | Thành phần tham gia | Mục đích & Đầu ra (Deliverable) |
| :--- | :---: | :---: | :--- |
| **Zalo / Messenger Group** | Hàng ngày | Cả 3 thành viên | Trao đổi nhanh các vấn đề phát sinh, nhắc deadline hàng ngày, chia sẻ link tài liệu. |
| **Họp Đồng bộ Tuần (Weekly Sync - MS Teams/Offline)** | 1 lần/tuần (Tối Chủ nhật, 30–45 phút) | Cả 3 thành viên | Review công việc tuần vừa qua trên Trello, đánh giá tiến độ so với MS Project, tháo gỡ vướng mắc & giao task tuần mới. Ghi **Biên bản họp ngắn (Meeting Minutes)**. |
| **Trello / Jira Board** | Cập nhật liên tục | Cả 3 thành viên | Quản lý công việc theo 4 cột: `Backlog / To Do` $\rightarrow$ `In Progress` $\rightarrow$ `Review / Testing` $\rightarrow$ `Done`. |
| **Google Drive / GitHub** | Liên tục | Cả 3 thành viên | Lưu trữ phiên bản báo cáo PMP, ảnh chụp màn hình minh chứng và mã nguồn HTML/CSS/JS. |

---

### 6.2. Hướng dẫn tạo Minh chứng Trello/Jira & MS Project (Để đạt trọn điểm)
1. **Trên Trello (hoặc Jira):**
   - Tạo 1 Board tên: `INS3044 - Hotel Booking System (Group X)`.
   - Tạo 4 cột: `To Do`, `In Progress`, `Testing / Review`, `Done`.
   - Đưa khoảng **15–20 thẻ công việc** từ bảng WBS vào, gán (Assign) đúng mặt 3 thành viên, gắn **Label** màu (Planning, UI/UX, Dev, QA) và **Due Date**.
   - **Quan trọng:** Chụp ảnh màn hình Board ở 2 thời điểm khác nhau (ví dụ: lúc đang làm dở dang và lúc hầu hết card đã sang `Done`) để dán vào Báo cáo mục 6!
2. **Trên MS Project:**
   - Nhập đúng 26 dòng ở Mục 3.1 phía trên, điền cột `Duration` và `Predecessors`, sau đó xuất PDF / chụp ảnh biểu đồ Gantt Chart dán vào Mục 3 của báo cáo.

---

## 7. Thách thức Quản lý (Management Challenges — Bắt buộc cho Slide thuyết trình)

Trong buổi thuyết trình 15 phút, đề bài yêu cầu tóm tắt các khó khăn quản lý gặp phải. Nhóm có thể trình bày 3 thách thức thực tế và cách giải quyết sau:
1. **Kiểm soát Phạm vi (Scope Creep Control):** Ban đầu nhóm muốn làm thêm tích hợp thanh toán QR thật và bản đồ Google Maps, nhưng nhận thấy sẽ bị trễ hạn nên PM đã áp dụng danh sách *Out-of-Scope*, giữ đúng 3 tính năng cốt lõi.
2. **Xung đột Lịch trình Cá nhân (Resource Availability):** Các thành viên có lịch thi giữa kỳ các môn khác nhau nên khó họp trực tiếp. Nhóm khắc phục bằng họp ngắn 30 phút online vào tối Chủ nhật và cập nhật trạng thái bất đồng bộ qua Trello.
3. **Đồng bộ giữa Tài liệu và Sản phẩm (Documentation-Code Alignment):** Đảm bảo mọi tính năng mô tả trong WBS và Scope khớp 100% với những gì chạy được trên Prototype HTML, tránh trường hợp "nói một đằng, demo một nẻo".
