# KẾ HOẠCH QUẢN LÝ DỰ ÁN (PMP) — BẢN NHÁP TIẾNG VIỆT (PHẦN 1)

**Tên dự án:** Hệ thống Đặt phòng và Quản lý Khách sạn (*Aurora Hotel Reservation & Booking System*)  
**Môn học:** INS3044 – IT Project Management  
**Quy mô nhóm:** 3 thành viên  

---

## 0. Cơ cấu Nhóm Dự án (3 Thành viên)

Để phân chia công việc hợp lý cho bảng RACI và lịch trình MS Project, nhóm 3 người được phân vai như sau:

| Mã | Vai trò trong dự án | Trách nhiệm chính |
| :--- | :--- | :--- |
| **TV1** | **Project Manager (PM) & Business Analyst (BA)** | Lập kế hoạch PMP, quản lý tiến độ (MS Project), điều phối Trello/Jira, kiểm soát rủi ro, phân tích nghiệp vụ In/Out-Scope, tổng hợp báo cáo & slide. |
| **TV2** | **UI/UX Designer & Frontend Developer** | Thiết kế luồng màn hình, xây dựng giao diện Web (HTML/CSS) chuẩn thẩm mỹ, tối ưu trải nghiệm cho cả Khách hàng và Lễ tân. |
| **TV3** | **JavaScript Developer & QA Tester** | Lập trình logic nghiệp vụ (kiểm tra phòng trống, tính tiền, LocalStorage, Check-in/Check-out), viết kịch bản kiểm thử (Test Cases) & rà soát lỗi trước khi demo. |

*(Ghi chú: Bạn chỉ cần điền Tên thật và MSSV của 3 bạn vào cột tương ứng sau này).*

---

## 0.1. Project Description (Mô tả Dự án — Bản rút gọn)

Dự án xây dựng **Hệ thống Đặt phòng và Quản lý Khách sạn trực tuyến (Aurora Hotel Reservation & Booking System)** cho **Aurora Grand Hotel** (khách sạn quy mô vừa gồm 4 hạng phòng) nhằm thay thế quy trình ghi nhận thủ công qua điện thoại và Excel vốn dễ xảy ra trùng lịch (overbooking) và mất thời gian xuất hóa đơn.

Với vai trò Văn phòng Quản lý Dự án (PMO), nhóm chịu trách nhiệm lập kế hoạch (PMP) và phát triển bản mẫu Web gồm 3 chức năng cốt lõi: **(1) Tìm kiếm & kiểm tra phòng trống theo thời gian thực**, **(2) Đặt phòng & xuất hóa đơn tự động**, và **(3) Bảng điều khiển Lễ tân (Check-in, Check-out, thống kê doanh thu)** — giúp xử lý đơn đặt phòng dưới 2 phút và xóa bỏ tình trạng đặt trùng phòng.

---

## 1. Project Scope and Objectives (Phạm vi & Mục tiêu Dự án — 1.0 điểm)

### 1.1. Tuyên bố Phạm vi (Scope Statement)

#### A. Trong phạm vi (In-Scope)
Hệ thống tập trung phát triển bản mẫu Web chức năng (HTML/CSS/JS) cùng bộ tài liệu quản lý dự án đầy đủ cho nghiệp vụ đặt phòng khách sạn vừa và nhỏ, bao gồm:
1. **Phân hệ Tìm kiếm & Xem thông tin phòng (Room Discovery & Availability):**
   - Tìm kiếm và lọc phòng theo ngày nhận phòng (Check-in), ngày trả phòng (Check-out), loại phòng (*Standard, Deluxe, Suite*) và số lượng khách.
   - Hiển thị chi tiết phòng: hình ảnh, giá theo đêm, tiện ích đi kèm và trạng thái phòng trống theo thời gian thực (mô phỏng).
2. **Phân hệ Đặt phòng & Thanh toán mô phỏng (Reservation & Billing):**
   - Biểu mẫu nhập thông tin khách hàng (Họ tên, SĐT, Email, yêu cầu đặc biệt).
   - Tự động tính số đêm lưu trú, giá phòng, thuế VAT/phí dịch vụ (10%) và tổng chi phí.
   - Chọn phương thức thanh toán mô phỏng và xuất **Phiếu xác nhận đặt phòng / Hóa đơn điện tử** kèm mã Booking duy nhất.
3. **Phân hệ Quản lý Lễ tân (Front-Desk / Admin Dashboard):**
   - Theo dõi danh sách toàn bộ đơn đặt phòng và tìm kiếm theo mã Booking/tên khách.
   - Xử lý quy trình nghiệp vụ tại quầy: **Xác nhận đặt $\rightarrow$ Check-in $\rightarrow$ Check-out** hoặc **Hủy phòng**.
   - Xem thống kê tổng quan: tổng số phòng, phòng đang có khách, tỷ lệ lấp đầy và doanh thu dự kiến.
4. **Tài liệu Quản lý Dự án (PMP Deliverables):**
   - Báo cáo PMP, sơ đồ WBS 3 cấp, lịch trình MS Project (Gantt Chart), ma trận RACI, dự toán ngân sách, Risk Register và minh chứng quản lý tác vụ trên Trello/Jira.

#### B. Ngoài phạm vi (Out-of-Scope)
Để kiểm soát tiến độ trong giới hạn thời gian môn học và tránh phình to phạm vi (*Scope Creep*), các hạng mục sau **không** thuộc phạm vi dự án:
1. **Thanh toán trực tuyến thực tế:** Không tích hợp API ngân hàng, thẻ tín dụng thật hay ví điện tử (VNPay, Momo, Stripe).
2. **Ứng dụng di động gốc (Native Mobile App):** Không phát triển ứng dụng riêng cho iOS/Android; hệ thống chạy trên trình duyệt Web (hỗ trợ Responsive).
3. **Các nghiệp vụ khách sạn mở rộng:** Không bao gồm quản lý nhà hàng/bếp, dịch vụ spa, quản lý nhân sự nội bộ, kế toán thuế hay kết nối khóa từ cửa phòng (IoT).
4. **Kết nối kênh phân phối bên thứ ba (OTA):** Không đồng bộ dữ liệu hai chiều với Booking.com, Agoda, Airbnb.
5. **Hạ tầng máy chủ/Database phân tán:** Không triển khai hệ thống Cloud phức tạp; Prototype sử dụng lưu trữ cục bộ trình duyệt (`localStorage`) để đảm bảo vận hành ổn định khi demo.

---

### 1.2. Mục tiêu Dự án theo chuẩn SMART (SMART Objectives)

| STT | Hạng mục | Mục tiêu chi tiết (Chuẩn SMART) |
| :--- | :--- | :--- |
| **1** | **Tiến độ (Schedule)** | Hoàn thành toàn bộ kế hoạch quản lý dự án (PMP), file tiến độ MS Project, bảng Trello và Prototype Web trước **Tuần 14** (tổng thời gian thực hiện dự kiến **12 tuần**). |
| **2** | **Chất lượng & Phạm vi (Scope/Quality)** | Xây dựng hoàn chỉnh Prototype Web bằng HTML/CSS/JS đáp ứng **100% (3/3)** phân hệ cốt lõi (*Tìm kiếm phòng, Đặt phòng & Hóa đơn, Dashboard Lễ tân*) với **0 lỗi nghiêm trọng (Critical/Blocker bugs)** trong buổi demo 15 phút. |
| **3** | **Hiệu quả vận hành (Efficiency)** | Tự động hóa quy trình đặt phòng và tính hóa đơn, giúp rút ngắn thời gian xử lý một giao dịch đặt phòng mô phỏng từ 10–15 phút (nhập tay) xuống còn **dưới 2 phút**. |
| **4** | **Ngân sách (Budget)** | Kiểm soát tổng chi phí dự án giả định không vượt quá ngân sách phê duyệt **60.000.000 VNĐ** (biên độ cho phép **$\pm 5\%$**). |
| **5** | **Quy trình & Hợp tác (Collaboration)** | Duy trì tỷ lệ hoàn thành công việc đúng hạn đạt **$\ge 90\%$** trên công cụ quản lý task (Trello/Jira) và tổ chức đều đặn **1 buổi họp đồng bộ tiến độ mỗi tuần**. |

---

## 2. Work Breakdown Structure — WBS (Phân rã công việc tối thiểu 3 cấp — 1.0 điểm)

Cấu trúc phân rã công việc được chia thành **5 gói công việc lớn (Cấp 1)**, **13 nhóm công việc (Cấp 2)** và **28 đầu việc cụ thể (Cấp 3)**:

- **1.0 Khởi tạo Dự án (Project Initiation)**
  - **1.1 Nghiên cứu & Chốt đề tài**
    - 1.1.1 Đọc hiểu yêu cầu môn học INS3044 & lựa chọn đề tài Số 11
    - 1.1.2 Thành lập nhóm 3 thành viên & phân định vai trò (PM, UI/FE, Logic/QA)
  - **1.2 Thiết lập Điều lệ & Phạm vi (Scope Definition)**
    - 1.2.1 Xác định danh sách In-Scope và Out-of-Scope
    - 1.2.2 Xây dựng bộ mục tiêu dự án theo chuẩn SMART

- **2.0 Lập Kế hoạch Dự án (Project Planning)**
  - **2.1 Lập kế hoạch Phạm vi & Tiến độ**
    - 2.1.1 Phân rã cấu trúc công việc WBS (tối thiểu 3 cấp độ)
    - 2.1.2 Lập bảng tiến độ Gantt Chart, thiết lập phụ thuộc & Milestones trên MS Project
  - **2.2 Lập kế hoạch Nguồn lực & Chi phí**
    - 2.2.1 Xây dựng Ma trận trách nhiệm RACI cho 3 thành viên
    - 2.2.2 Liệt kê yêu cầu phần cứng/phần mềm & lập bảng ngân sách (Cost Baseline)
  - **2.3 Lập kế hoạch Rủi ro & Giao tiếp**
    - 2.3.1 Lập Risk Register (tối thiểu 6 rủi ro), đánh giá tác động & phương án giảm thiểu
    - 2.3.2 Thiết lập lịch họp nhóm, kênh liên lạc & khởi tạo bảng Trello/Jira

- **3.0 Thiết kế & Xây dựng Bản mẫu Hệ thống (System Prototype Execution)**
  - **3.1 Phân tích & Thiết kế Giao diện (UI/UX)**
    - 3.1.1 Thiết kế luồng người dùng (User Flow) cho Khách hàng & Lễ tân
    - 3.1.2 Thiết kế bộ nhận diện màu sắc, bố cục (Wireframe) các màn hình chính
  - **3.2 Phát triển Giao diện Web (HTML/CSS)**
    - 3.2.1 Xây dựng trang Khách hàng: Banner, Bộ lọc tìm kiếm & Danh sách phòng
    - 3.2.2 Xây dựng Modal Đặt phòng & Giao diện Hóa đơn xác nhận
    - 3.2.3 Xây dựng Bảng điều khiển Lễ tân (Dashboard thống kê & Bảng quản lý Booking)
  - **3.3 Phát triển Logic & Dữ liệu (JavaScript)**
    - 3.3.1 Thiết lập dữ liệu mẫu phòng khách sạn & cơ chế lưu trữ `localStorage`
    - 3.3.2 Lập trình logic lọc phòng trống, tính số đêm, tính thuế VAT & tạo mã Booking
    - 3.3.3 Lập trình luồng Lễ tân: Xác nhận, Check-in, Check-out, Hủy phòng & Cập nhật doanh thu

- **4.0 Kiểm thử & Kiểm soát Chất lượng (Testing & Monitoring)**
  - **4.1 Kiểm thử Chức năng (Functional Testing)**
    - 4.1.1 Soạn thảo danh sách Test Cases cho cả 3 tính năng cốt lõi
    - 4.1.2 Chạy kiểm thử chéo trên trình duyệt & ghi nhận lỗi lên Trello/Jira
  - **4.2 Khắc phục lỗi & Tối ưu (Bug Fixing & Refinement)**
    - 4.2.1 Sửa các lỗi logic tính toán ngày/tiền và lỗi hiển thị giao diện
    - 4.2.2 Kiểm thử hồi quy (Regression Testing) & chuẩn bị bộ dữ liệu demo mượt mà

- **5.0 Nghiệm thu, Báo cáo & Thuyết trình (Project Closing)**
  - **5.1 Hoàn thiện Hồ sơ Báo cáo PMP**
    - 5.1.1 Tổng hợp toàn bộ nội dung báo cáo & xuất minh chứng ảnh chụp Trello/MS Project
    - 5.1.2 Chuyển ngữ toàn bộ tài liệu & Prototype sang Tiếng Anh (nếu yêu cầu), định dạng xuất file PDF
  - **5.2 Chuẩn bị Thuyết trình & Đóng gói Nộp bài**
    - 5.2.1 Thiết kế Slide thuyết trình (gồm cả phần *Management Challenges*)
    - 5.2.2 Chạy thử bài thuyết trình (15 phút) & Demo Prototype
    - 5.2.3 Đóng gói file `.ZIP` (PDF Report, MS Project, Code Prototype, Slides) nộp lên MS Teams
