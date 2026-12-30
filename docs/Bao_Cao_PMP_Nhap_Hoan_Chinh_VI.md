# BÁO CÁO NGHIÊN CỨU ĐỒ ÁN MÔN HỌC — INS3044 (CHUẨN VNU-IS)

**TRƯỜNG / KHOA:** `[Nhập Tên Trường & Khoa — Ví dụ: Trường Quốc tế — ĐHQGHN (VNU-IS)]`  
**HỌC PHẦN:** INS3044 — Quản lý Dự án Công nghệ Thông tin (*IT Project Management*)  
**GIẢNG VIÊN HƯỚNG DẪN:** `[Nhập Họ và Tên Giảng viên]`  

---

## TÊN ĐỀ TÀI NGHIÊN CỨU

### Quản lý Dự án Hệ thống Đặt phòng Khách sạn Aurora Grand Hotel

**NHÓM SINH VIÊN THỰC HIỆN (NHÓM 3 THÀNH VIÊN):**
1. **Kim Anh** (`TV1`) — MSSV: `[MSSV 1]` — Quản lý Dự án (PM) &amp; Phân tích Nghiệp vụ (BA) *(120 giờ)*
2. **Kim Ngân** (`TV2`) — MSSV: `[MSSV 2]` — Thiết kế Giao diện UI/UX &amp; Phát triển Frontend *(120 giờ)*
3. **Quỳnh Hương** (`TV3`) — MSSV: `[MSSV 3]` — Lập trình Logic Nghiệp vụ &amp; Kiểm thử QA *(120 giờ)*

*Hà Nội, Tháng 12 Năm 2026*

---

## LỜI CAM ĐOAN VÀ BẢO MẬT DỮ LIỆU

Nhóm tác giả cam đoan toàn bộ hồ sơ quản trị dự án, sơ đồ cấu trúc công việc, lịch trình, dự toán ngân sách, công cụ theo dõi tiến độ và Prototype Web **Aurora Grand Hotel** (*địa chỉ giả lập nghiệp vụ: Số 1 Trịnh Văn Bô, Xuân Phương, Hà Nội*) là kết quả nghiên cứu và thực hiện nghiêm túc của nhóm trong học phần **INS3044**. Mọi dữ liệu phòng mẫu, khách hàng mẫu và giao dịch thanh toán mô phỏng đều phục vụ mục đích thực nghiệm học thuật; nhóm không sử dụng dữ liệu cá nhân thật (PII) hay ngụy tạo giao dịch tài chính thật.

---

## TÓM TẮT (ABSTRACT)

Dự án tập trung phát triển hệ thống đặt phòng và quản lý khách sạn trực tuyến cho một khách sạn quy mô vừa sở hữu **4 hạng phòng** (*Standard, Superior, Deluxe, Suite* — **Aurora Grand Hotel**). Hệ thống thay thế các quy trình đặt phòng thủ công trước đây qua điện thoại và bảng tính Excel vốn dễ phát sinh sai sót đặt trùng phòng (*double-bookings*) và mất thời gian xuất hóa đơn bằng tay. Đóng vai trò **Văn phòng Quản lý Dự án (PMO)**, nhóm thực hiện hoạch định, giám sát tiến độ, kiểm soát ngân sách – rủi ro và xây dựng Prototype Web chạy trực tiếp trên trình duyệt tích hợp **3 chức năng cốt lõi**: *(1) tìm kiếm và kiểm tra phòng trống theo thời gian thực*; *(2) đặt phòng và xuất hóa đơn tự động*; và *(3) bảng điều khiển lễ tân phục vụ check-in, check-out và báo cáo doanh thu*. Giải pháp giúp xử lý mỗi yêu cầu đặt phòng trong **dưới 2 phút** và triệt tiêu nguy cơ đặt trùng lịch.

Về mặt quản trị dự án, nhóm chuẩn hóa **WBS 3 cấp** (5 giai đoạn – 21 gói việc – 5 mốc `M1–M5`), quản trị đường găng **12 tuần (`480 giờ` mạng công việc) kèm 2 tuần đệm**, phân công **RACI** trong tổng quỹ **360 giờ công (`120h × 3`)**, dự toán **Bottom-Up 60.000.000 VNĐ** (`52,0M` thực thi + `8,0M` dự phòng) và theo dõi tiến độ qua **18 thẻ Trello** cùng **Google Sheet trực tuyến**. Prototype tại `docs/3_Prototype/` chạy ổn định trên trình duyệt (sẵn sàng mở từ `.ZIP` hoặc **GitHub Pages**), hoàn tất cả 3 chức năng dưới 2 phút và vượt qua toàn bộ 8 kịch bản kiểm thử chức năng.

---

## MỤC LỤC (TABLE OF CONTENTS)

- **LỜI CAM ĐOAN VÀ BẢO MẬT DỮ LIỆU**
- **TÓM TẮT (ABSTRACT)**
- **DANH MỤC SƠ ĐỒ &amp; BẢNG BIỂU**
- **PHẦN MỞ ĐẦU (INTRODUCTION):** Bối cảnh, Bài toán, Mục tiêu SMART (`SO1–SO3`) &amp; Phạm vi
- **CHƯƠNG 1. TỔNG QUAN VÀ CÁC GIẢI PHÁP LIÊN QUAN**
- **CHƯƠNG 2. CƠ SỞ LÝ THUYẾT, WBS 3 CẤP VÀ LỊCH TRÌNH ĐƯỜNG GĂNG (12 TUẦN)**
- **CHƯƠNG 3. PHÂN CÔNG NHÂN SỰ (RACI), NGÂN SÁCH 60M, RỦI RO &amp; TRUYỀN THÔNG**
- **CHƯƠNG 4. THIẾT KẾ PROTOTYPE WEB 3 CHỨC NĂNG &amp; LUẬN GIẢI LỰA CHỌN**
- **CHƯƠNG 5. KIỂM THỬ PROTOTYPE VÀ ĐÁNH GIÁ SO SÁNH BASELINE**
- **KẾT LUẬN, THÁCH THỨC QUẢN LÝ VÀ HƯỚNG PHÁT TRIỂN**
- **TÀI LIỆU THAM KHẢO &amp; PHỤ LỤC CÔNG BỐ SỬ DỤNG AI**

---

## DANH MỤC SƠ ĐỒ &amp; BẢNG BIỂU

- **Hệ thống 6 Sơ đồ Trực quan trong Báo cáo (kèm bản Vector in nét cao tại [1_Bao_Cao_PMP_Hoan_Chinh_VI.html](file:///c:/it/docs/1_Bao_Cao_PMP_Hoan_Chinh_VI.html)):**
  1. *Hình 1 (Chương 2):* Sơ đồ Cây Phân rã Công việc WBS 3 cấp (`1.0–5.2`).
  2. *Hình 2 (Chương 2):* Sơ đồ Luồng Đường găng 12 Tuần và 5 Cổng Mốc (`M1–M5`).
  3. *Hình 3 (Chương 3):* Sơ đồ Phân công Trách nhiệm &amp; Quỹ 360 Giờ của 3 Thành viên.
  4. *Hình 4 (Chương 3):* Biểu đồ Chi phí Tích lũy S-Curve (`52,0M` Dự toán / `60,0M` Cost Baseline).
  5. *Hình 5 (Chương 3):* Ma trận Nhiệt &amp; Phân loại 8 Rủi ro Trọng yếu (`R1–R8`).
  6. *Hình 6 (Chương 4):* Sơ đồ Luồng Hoạt động Prototype 3 Chức năng Cốt lõi.

---

## PHẦN MỞ ĐẦU (INTRODUCTION)

### 0.1 Đặt vấn đề và Tính cấp thiết (Bối cảnh → Vấn đề → Giải pháp)
**Bối cảnh:** Với các khách sạn quy mô vừa vận hành **4 hạng phòng** (*Standard, Superior, Deluxe, Suite*), việc số hóa quy trình tiếp nhận đặt phòng là yếu tố sống còn để giữ trải nghiệm khách hàng và tối ưu công suất buồng phòng.  
**Vấn đề:** Quy trình đặt phòng truyền thống qua **điện thoại và Excel** dễ gây ra **đặt trùng phòng (*double-bookings*)**, mất **10–15 phút** tính tiền xuất hóa đơn thủ công cho mỗi đơn, và khiến lễ tân thiếu góc nhìn tức thời về tình trạng Check-in, Check-out cũng như doanh thu.  
**Giải pháp:** Nhóm sinh viên đóng vai trò **PMO** hoạch định dự án theo chuẩn **PMBOK** và phát triển Prototype Web chạy trình duyệt (`docs/3_Prototype/`) giải quyết trọn vẹn **3 chức năng cốt lõi**, giúp đặt phòng trong **dưới 2 phút** và loại bỏ hoàn toàn đặt trùng lịch.

### 0.2 Mục tiêu Nghiên cứu (SMART)

| Mã | Mục tiêu Cụ thể theo Tiêu chí SMART | Tiêu chí Đo lường | Thời hạn |
| :---: | :--- | :--- | :---: |
| **SO1** | Hoàn thiện hồ sơ Quản trị Dự án INS3044 chuẩn PMBOK (Scope, WBS, Lịch CPM, RACI, Ngân sách 60M, Rủi ro, Trello, Google Sheet, Slide). | Đủ 4 hạng mục nộp Teams; đồng bộ 100% số liệu `360h` &amp; `60M VNĐ`. | Tuần 1–12 (+Đệm W13–14) |
| **SO2** | Xây dựng Prototype Web 4 hạng phòng (`12 phòng P101–P403`) tích hợp 3 chức năng: Tìm phòng thời gian thực, Đặt &amp; Hóa đơn tự động, Bảng Lễ tân. | Xử lý đặt phòng `&lt; 2 phút`; `0` đặt trùng; chạy ngay trên trình duyệt / GitHub Pages. | Tuần 3–10 (`M2–M4`) |
| **SO3** | Kiểm chứng chất lượng giao diện Luxury Boutique (VI/EN, Responsive, thông báo ảnh minh họa) và bộ kiểm thử chức năng. | Vượt qua `8/8` kịch bản kiểm thử chức năng, `0` lỗi Console, lưu bền vững qua `F5`. | Tuần 9–10 (`M4`) |

### 0.3 Đối tượng và Phạm vi Nghiên cứu (`In-Scope` &amp; `Out-of-Scope`)
- **Trong phạm vi (`In-Scope`):** (1) Tìm kiếm &amp; kiểm tra phòng trống thời gian thực trên 4 hạng phòng; (2) Đặt phòng tự động (VAT 10% + Phí DV 5%, chống trùng lịch nửa mở), xuất/in hóa đơn dưới 2 phút &amp; tra cứu hủy đơn; (3) Bảng Lễ tân (Check-in, Check-out, Thu tiền, Bảo trì, Doanh thu &amp; Reset Demo); cùng trọn bộ hồ sơ PMP INS3044 và triển khai tĩnh qua `.ZIP` / **GitHub Pages**.
- **Ngoài phạm vi (`Out-of-Scope`):** Không yêu cầu máy chủ cơ sở dữ liệu ngoài; không kết nối thanh toán tiền thật qua ngân hàng; không xây dựng App di động native, đồng bộ sàn OTA bên ngoài hay khóa từ IoT.

---

## CHƯƠNG 1. TỔNG QUAN VÀ CÁC GIẢI PHÁP LIÊN QUAN

### 1.1 Bối cảnh và Yêu cầu Cốt lõi
Bài toán đặt phòng khách sạn 4 hạng phòng đòi hỏi sự nhất quán giữa giao diện tìm kiếm của khách, thuật toán kiểm tra khoảng ngày lưu trú không giao nhau và công cụ điều phối của lễ tân. Bên cạnh yêu cầu nghiệp vụ, mọi thẻ phòng đều phải tuân thủ quy tắc minh bạch: hiển thị bảng kê chi phí rõ ràng trước khi xác nhận và gắn thông báo *"Hình ảnh phòng chỉ mang tính chất minh họa. Hình ảnh thực tế có thể khác."*

### 1.2 Ma trận So sánh Các Giải pháp Hiện hữu &amp; Khoảng trống

| STT | Giải pháp Hiện hữu | Cơ chế Vận hành | Ưu điểm | Hạn chế / Khoảng trống |
| :---: | :--- | :--- | :--- | :--- |
| 1 | **Điện thoại &amp; Excel thủ công** | Lễ tân ghi nhận và gõ hóa đơn bằng tay. | Không tốn chi phí phần mềm. | Dễ đặt trùng phòng; tốn 10–15 phút/đơn; thiếu báo cáo tức thì. |
| 2 | **Hệ thống Server Cồng kềnh** | Đòi hỏi cài đặt máy chủ cơ sở dữ liệu phức tạp. | Phù hợp chuỗi khách sạn lớn. | Dễ lỗi môi trường khi chấm Prototype `.ZIP`; vượt phạm vi môn học PMO. |
| 3 | **Sàn OTA bên ngoài** | Trung gian phân phối phòng thương mại. | Lưu lượng khách cao. | Hoa hồng cao; khách sạn không chủ động quy trình lễ tân nội bộ. |
| 4 | **Khung chuẩn PMBOK (PMI)** | Bộ chuẩn WBS, CPM, Bottom-Up, RACI, Risk, CCB. | Chuẩn mực quản trị dự án tin cậy. | Cần áp dụng cụ thể vào dự án khách sạn 4 hạng phòng của nhóm. |

**Hướng giải quyết của nhóm:** Xây dựng **Prototype Web Tĩnh (`docs/3_Prototype/`)** gọn nhẹ chạy ngay trên trình duyệt (mở được từ `.ZIP` hoặc link **GitHub Pages**), đáp ứng trọn vẹn 3 chức năng cốt lõi và gắn 1-1 với bộ công cụ quản lý dự án PMO.

---

## CHƯƠNG 2. CƠ SỞ LÝ THUYẾT, WBS 3 CẤP VÀ LỊCH TRÌNH ĐƯỜNG GĂNG (12 TUẦN)

### 2.1 Cơ sở Lý thuyết &amp; Mô hình Hóa Đặt phòng
- **Nguyên tắc WBS &amp; Đường găng (CPM):** Áp dụng quy tắc **100% Rule** khi phân rã công việc từ trên xuống; công việc có độ trễ toàn phần $\text{TS} = \text{LS} - \text{ES} = 0$ nằm trên Đường găng quyết định thời hạn dự án (12 tuần = 480 giờ lịch trình).
- **Mô hình Chống Đặt trùng Khoảng Nửa mở ($[t_{\text{in}}, t_{\text{out}})$) &amp; Tính Hóa đơn:**  
  Hai khoảng thời gian $[t_{\text{in}}^{(1)}, t_{\text{out}}^{(1)})$ và $[t_{\text{in}}^{(2)}, t_{\text{out}}^{(2)})$ trên cùng phòng $r$ bị trùng **khi và chỉ khi** $t_{\text{in}}^{(1)} &lt; t_{\text{out}}^{(2)} \land t_{\text{out}}^{(1)} &gt; t_{\text{in}}^{(2)}$ (nhờ vậy khách mới được phép nhận phòng ngay trong ngày khách trước trả phòng). Tổng hóa đơn $T$ cho $N$ đêm với đơn giá $P_r$ được tính tự động:
  $$\text{Subtotal} = P_r \cdot N, \quad \text{VAT} = 0.10 \cdot \text{Subtotal}, \quad \text{Fee} = 0.05 \cdot \text{Subtotal}, \quad T = \text{Subtotal} + \text{VAT} + \text{Fee}$$

### 2.2 Sơ đồ Phân rã Công việc WBS 3 Cấp (Hình 1)

```mermaid
flowchart TD
    P["0.0 DỰ ÁN AURORA GRAND HOTEL (360 Giờ • 60M VNĐ)"]
    P --> P1["1.0 Khởi tạo (W1 • M1)"]
    P --> P2["2.0 Phân tích &amp; Kế hoạch (W2-3 • M2)"]
    P --> P3["3.0 Prototype Web Tĩnh (W4-8 • M3)"]
    P --> P4["4.0 Kiểm thử QA (W9-10 • M4)"]
    P --> P5["5.0 Đóng gói &amp; Bảo vệ (W11-12 • M5)"]

    P1 --> W1["1.1 Charter &amp; SMART / 1.2 RACI &amp; 60M / 1.3 Scope &amp; WBS / 1.4 Lịch XML &amp; Trello"]
    P2 --> W2["2.1 Đặc tả 3 Chức năng / 2.2 4 Hạng phòng / 2.3 Lễ tân / 2.4 Luxury UI / 2.5 Chống trùng"]
    P3 --> W3["3.1 localStorage &amp; 12P / 3.2 Trùng &amp; VAT / 3.3 Tìm kiếm / 3.4 Hóa đơn &lt;2p / 3.5 Lễ tân / 3.6 VI-EN"]
    P4 --> W4["4.1 Chạy 8 Kịch bản QA / 4.2 Responsive &amp; Console / 4.3 GitHub Pages &amp; .ZIP / 4.4 Sửa lỗi"]
    P5 --> W5["5.1 Báo cáo PMP, Google Sheet &amp; Trello / 5.2 Slide 15p, GitHub Pages &amp; Nén .ZIP"]
```

*(Chi tiết phân rã 21 gói việc và tiêu chí nghiệm thu từng đầu việc được đồng bộ trên file Lịch trình và Google Sheet của nhóm).*

### 2.3 Sơ đồ Đường găng 12 Tuần (`480 Giờ`) và 5 Mốc Kiểm soát (`M1–M5`) (Hình 2)
File MS Project chuẩn MSPDI gồm **26 dòng** được lưu riêng tại [2_Schedule_INS3044.xml](file:///c:/it/docs/2_Schedule_INS3044.xml) và bản in Gantt màu tại [2_Schedule_Gantt_INS3044.html](file:///c:/it/docs/2_Schedule_Gantt_INS3044.html). Sơ đồ dưới đây trực quan hóa luồng **Đường găng (`0h` Slack)** so với các nhánh song song có dự trữ (**`+8h` Float**):

```mermaid
flowchart LR
    S1["1.1–1.2 Khởi tạo (W1 • 40h)"] --> M1(("M1: Chốt Phạm vi"))
    M1 --> S21["2.1 WBS &amp; Lịch CPM (W2 • 40h)"]
    S21 --> S22["2.2 RACI &amp; 60M (32h • Float +8h)"]
    S21 --> S23["2.3 Rủi ro &amp; Trello (W3 • 40h)"]
    S22 --> M2(("M2: Chốt PMP"))
    S23 --> M2
    M2 --> S31["3.1 User Flow &amp; UI (W4 • 40h)"]
    S31 --> S32["3.2.1–3.2.2 Tìm phòng &amp; Hóa đơn (104h)"]
    S31 --> S33["3.3.1–3.3.2 Seed &amp; Chống trùng (96h • Float +8h)"]
    S32 --> S34["3.2.3 &amp; 3.3.3 Bảng Lễ tân &amp; Reset (56h)"]
    S33 --> S34
    S34 --> M3(("M3: Đóng băng Code W8"))
    M3 --> S4["4.1–4.2 Test QA &amp; Chạy Tĩnh (W9–10 • 80h)"]
    S4 --> M4(("M4: QA Đạt Chuẩn"))
    M4 --> S5["5.1–5.2 Báo cáo, Slide &amp; .ZIP (W11–12 • 80h)"]
    S5 --> M5(("M5: Sẵn sàng + Đệm W13–14"))
```

**Cơ chế bảo vệ Đường găng:** Nhóm áp dụng **Fast-Tracking** (tách luồng giao diện `3.2.1–3.2.2` chạy song song với luồng logic `3.3.1–3.3.2` để tạo `8h` dự trữ) và giữ **2 tuần đệm `W13–W14`** trước hạn nộp MS Teams Tuần 14.

---

## CHƯƠNG 3. PHÂN CÔNG NHÂN SỰ (RACI), NGÂN SÁCH 60M, RỦI RO &amp; TRUYỀN THÔNG

### 3.1 Sơ đồ Phân công Trách nhiệm 360 Giờ &amp; Ma trận RACI (Hình 3)
Để thầy dễ theo dõi cấu trúc phân chia công việc của nhóm 3 người (**120 giờ/thành viên = 360 giờ**), sơ đồ dưới đây tóm tắt vai trò và sản phẩm đầu ra chính của từng bạn (bảng kiểm chi tiết 22 đầu việc được theo dõi trực tiếp trên **Google Sheet nhóm** và [Checklist_Cong_Viec_Bao_Cao_3_Nguoi.md](file:///c:/it/docs/Checklist_Cong_Viec_Bao_Cao_3_Nguoi.md)):

```mermaid
flowchart LR
    G["NHÓM PMO (360 Giờ Công)"]
    G --> A["TV1: Kim Anh — PM &amp; BA (120h • 18,0M)"]
    G --> B["TV2: Kim Ngân — UI/UX &amp; Frontend (120h • 14,4M)"]
    G --> C["TV3: Quỳnh Hương — Logic &amp; QA (120h • 14,4M)"]

    A --> A1["Charter, SMART, WBS 3 cấp, Lịch CPM 480h"]
    A --> A2["RACI, Ngân sách 60M, Rủi ro, CCB, Trello &amp; Báo cáo"]
    B --> B1["Luxury Design System &amp; Giao diện Tìm phòng 4 hạng"]
    B --> B2["Modal Hóa đơn &lt;2p, Bảng Lễ tân, Song ngữ VI/EN"]
    C --> C1["Thuật toán Chống Đặt trùng &amp; Tính VAT 10% + Phí 5%"]
    C --> C2["localStorage, Reset Demo, 8 Test QA &amp; GitHub Pages"]
```

| Nhóm Công việc (Bảng 3.1 — RACI) | TV1: Kim Anh | TV2: Kim Ngân | TV3: Quỳnh Hương |
| :--- | :---: | :---: | :---: |
| 1.0 Khởi tạo, Scope, WBS &amp; Lịch trình | **R / A** | C | C |
| 2.0 Đặc tả 3 Chức năng, Mô hình 4 Hạng &amp; Luxury UI | **R / A** | **R** | **R** |
| 3.0 Thi công Prototype Web Tĩnh (Tìm phòng, Hóa đơn, Lễ tân) | A | **R** (Giao diện) | **R** (Logic/Lưu trữ) |
| 4.0 Kiểm thử QA, Responsive &amp; GitHub Pages | A / C | R (UI) | **R** (QA) |
| 5.0 Báo cáo PMP, Google Sheet, Slide 15p &amp; Đóng gói `.ZIP` | **R / A** | R | R |

### 3.2 Dự toán Ngân sách Bottom-Up (`60.000.000 VNĐ`), Đường cong S-Curve &amp; Phản biện Chi phí
*Ghi chú minh bạch:* Con số `60.000.000 VNĐ` là **khung dự toán quy đổi công sức phát triển trọn gói 360 giờ trong 3 tháng** phục vụ bài toán quản lý chi phí INS3044 — **không phải tiền duy trì chạy web hằng tháng** (khi đưa web tĩnh lên **GitHub Pages**, chi phí hosting bằng **0 đồng**).

| Hạng mục Chi phí (Bảng 3.2) | Diễn giải Tính toán | Thành tiền (VNĐ) | Tỷ trọng |
| :--- | :--- | :---: | :---: |
| 1. Nhân công Kim Anh (`TV1` — PM/BA) | 120 giờ (`14+26+24+26+30`) × 150.000đ/h | 18.000.000 | 34,6% |
| 2. Nhân công Kim Ngân (`TV2` — UI/FE) | 120 giờ (`5+10+80+15+10`) × 120.000đ/h | 14.400.000 | 27,7% |
| 3. Nhân công Quỳnh Hương (`TV3` — Logic/QA) | 120 giờ (`5+10+80+20+5`) × 120.000đ/h | 14.400.000 | 27,7% |
| 4. Công cụ Thiết kế, Cộng tác &amp; Internet | Khấu hao 3 tháng nhóm thực hiện | 4.200.000 | 8,1% |
| 5. In ấn Tài liệu, Dữ liệu Mẫu &amp; Bảo vệ | Hồ sơ đối chiếu &amp; hậu cần thuyết trình | 1.000.000 | 1,9% |
| **Tổng Dự toán Cơ sở (PV)** | **Chi phí thực thi kế hoạch chuẩn** | **52.000.000** | **100,0%** |
| 6. Quỹ Dự phòng Rủi ro (*Contingency Reserve*) | +15,38% dự phòng chỉnh sửa &amp; QA | 8.000.000 | +15,38% |
| **ĐƯỜNG CƠ SỞ NGÂN SÁCH (COST BASELINE)** | **Ngân sách phê duyệt tối đa (±5%)** | **60.000.000** | **—** |

**Biểu đồ Chi phí Tích lũy S-Curve theo 5 Giai đoạn (Hình 4):**

```mermaid
xychart-beta
    title "Đường cong Chi phí Tích lũy S-Curve (Triệu VNĐ • Trần Baseline 60M)"
    x-axis ["GĐ1 (W1)", "GĐ2 (W2-3)", "GĐ3 (W4-8)", "GĐ4 (W9-10)", "GĐ5 (W11-12)"]
    y-axis "Triệu VNĐ" 0 --> 65
    bar [3.5, 9.5, 24.0, 8.5, 6.5]
    line [3.5, 13.0, 37.0, 45.5, 52.0]
```

**Rủi ro Tổn hại &amp; Tự đánh giá Tối ưu Ngân sách:**
- *Rủi ro tổn hại:* Dự án có thể đối mặt **Cost Overrun** (vượt 360h nếu sửa lỗi muộn ở `GĐ4`), **Rework Cost** (thay đổi thiết kế ngay đỉnh dốc `GĐ3` = `24M`) hoặc **Sunk Cost** (`37M` chi phí chìm nếu hủy ngang sau `M3`).
- *Đánh giá tối ưu:* Phân bổ đều `120h/người` bảo đảm công bằng trong nhóm 3 sinh viên; nhưng nếu triển khai thương mại thật thì chưa tối ưu ở 3 điểm: (1) tỷ trọng PM/BA (`34,6%`) cao hơn chuẩn doanh nghiệp (~20–25%) do yêu cầu báo cáo/WBS môn học; (2) chưa tách chi phí kiểm thử độc lập; và (3) chưa cộng phí vận hành/bảo trì sau bàn giao.

### 3.3 Quản lý Rủi ro (`R1–R8`) và Sơ đồ Nhiệt (Hình 5)

```mermaid
flowchart LR
    subgraph H["Mức CAO (P×I = 6)"]
        R1["R1: Đặt trùng ngày giao nhau"]
        R3["R3: Rối dữ liệu / Xóa cache khi Demo"]
        R6["R6: Lệch tài liệu hoặc Khách đổi yêu cầu"]
    end
    subgraph M["Mức TRUNG BÌNH (P×I = 3–4)"]
        R2["R2: Sai công thức VAT / Doanh thu"]
        R4["R4: Lỗi Responsive máy chiếu"]
        R5["R5: Máy chấm bài thiếu môi trường"]
        R7["R7: Hiểu nhầm ảnh phòng minh họa"]
        R8["R8: Trùng lịch thi Tuần 7–8"]
    end
```

| Mã | Biện pháp Giảm thiểu (Mitigation) | Kế hoạch Ứng phó (Contingency) |
| :---: | :--- | :--- |
| **R1** | Hàm `isRoomAvailable()` kiểm tra nửa mở `[checkIn, checkOut)` và check lại trước khi lưu. | Chặn đơn trùng tức thì, giữ phòng ở trạng thái *Đã có khách*. |
| **R2** | Tự động hóa `computePricing()` (`10% VAT + 5% Phí`) &amp; lọc đơn đã thu chưa hủy. | Kiểm thử hồi quy kỹ trước khi đóng băng mã nguồn `M4`. |
| **R3** | Lưu bền vững bằng `localStorage` kèm nút `Reset Demo Data` một chạm. | Khôi phục sạch 12 phòng &amp; 2 đơn mẫu ngay trước lúc Demo. |
| **R4** | CSS Responsive 3 cấp ngắt &amp; bảng cuộn ngang. | Test trực tiếp trên độ phân giải `1280×720` và di động. |
| **R5** | Chọn **Web Tĩnh không cần SQL**, mở chạy thẳng từ `.ZIP`. | Kèm link dự phòng chạy công khai trên **GitHub Pages**. |
| **R6** | Rà soát đồng bộ toàn bộ `docs/` &amp; Google Sheet; áp dụng **CCB** nếu khách thay đổi. | Thống nhất lại Baseline bằng văn bản trước khi làm tiếp. |
| **R7** | Ghim thông báo *"Hình ảnh phòng chỉ mang tính chất minh họa. Hình ảnh thực tế có thể khác."* | Nhấn mạnh tính chất minh họa trong cả Báo cáo &amp; Slide. |
| **R8** | Tách rõ UI (`TV2`) và Logic (`TV3`); giữ 2 tuần đệm `W13–W14`. | `TV1` hỗ trợ san sẻ công việc test &amp; tài liệu. |

### 3.4 Kế hoạch Truyền thông, Trello &amp; Xử lý Khi Khách hàng Không Đồng ý (CCB)
- **Kỷ luật giao tiếp:** Họp Stand-up 3 buổi/tuần (15 phút), đánh giá cổng mốc `M1–M5`, quản lý 18 thẻ Kanban trên [trello_simulator.html](file:///c:/it/docs/trello_simulator.html) và theo dõi tiến độ `18/22` trên **Google Sheet** của nhóm.
- **Nếu khách hàng / chủ đầu tư không đồng ý (CCB Protocol):**
  - *Ở `M1–M2` (trước khi lập trình, chi phí mới `3,5M–13M`):* Đề xuất **chia pha MVP** giữ 3 chức năng cốt lõi, cắt bớt phần mở rộng để giảm ~25–30% ngân sách rồi chốt lại Baseline.
  - *Ở `M3–M4` (đòi thêm tính năng):* Lập **Change Request (CR)** tính lại phạm vi – thời gian – chi phí, tuyệt đối không code miễn phí làm vỡ Đường găng.
  - *Ở `M5` (không nghiệm thu hoặc hủy dự án):* Đối chiếu *Acceptance Criteria* đã ký ở `M1–M2` + kết quả test; thanh toán theo từng Milestone đã hoàn thành để khóa chi phí chìm (*Sunk Cost*).

---

## CHƯƠNG 4. THIẾT KẾ PROTOTYPE WEB 3 CHỨC NĂNG &amp; LUẬN GIẢI LỰA CHỌN

### 4.1 Sơ đồ Luồng Hoạt động 3 Chức năng Cốt lõi (Hình 6)

```mermaid
flowchart LR
    U["Khách hàng / Lễ tân"] --> F1["1. Tìm kiếm Thời gian thực (4 Hạng phòng P101–P403)"]
    F1 -->|"Kiểm tra [Check-in, Check-out) &amp; Bảo trì"| F2["2. Đặt phòng &amp; Hóa đơn Tự động (&lt; 2 phút)"]
    F2 -->|"Chống đặt trùng + VAT 10% + Phí 5%"| S[("localStorage Trình duyệt + Reset Demo")]
    S --> F3["3. Bảng Lễ tân (Check-in / Check-out / Doanh thu KPI)"]
```

### 4.2 Mô tả Chi tiết Prototype Web Tĩnh (`docs/3_Prototype/`)
Prototype được thiết kế theo phong cách **Luxury Boutique Hotel** (`#F6F5EF`, `#DCE8DF`, `#536F58`, `#B49A70`, `#30352F`), chạy độc lập bằng [index.html](file:///c:/it/docs/3_Prototype/index.html), [styles.css](file:///c:/it/docs/3_Prototype/styles.css), [app.js](file:///c:/it/docs/3_Prototype/app.js) cho **4 hạng phòng (12 phòng `P101–P403`)**, hỗ trợ chuyển ngữ **VI / EN**:
1. **Chức năng 1 — Tìm kiếm &amp; Kiểm tra Phòng trống Thời gian thực:** Lọc theo ngày, hạng phòng (`Standard`, `Superior`, `Deluxe`, `Suite`) và số khách; hiển thị tức thì *Còn trống*, *Đã có khách*, hoặc *Bảo trì* kèm thông báo ảnh phòng chỉ mang tính chất minh họa.
2. **Chức năng 2 — Đặt phòng &amp; Xuất Hóa đơn Tự động (`&lt; 2 phút`):** Tái kiểm tra trùng lịch trước khi lưu, tính tự động `Subtotal + VAT 10% + Phí DV 5%`, xuất hóa đơn mã `AUR-2026-xxx` hỗ trợ in ấn và cho phép khách xem/hủy tại tab *Đơn của tôi*.
3. **Chức năng 3 — Bảng Điều khiển Lễ tân (*Front-Desk Dashboard*):** 4 KPI trực tiếp (*Tổng phòng, Phòng bận/Bảo trì, Đơn hiệu lực, Doanh thu Đã thu*), sơ đồ trạng thái 12 phòng (bật/tắt bảo trì), xử lý *Thu tiền / Check-in / Check-out / Hủy* và nút `Reset Demo Data`.

### 4.3 Luận giải Lựa chọn Kỹ thuật &amp; Đánh đổi (*Justification &amp; Trade-offs*)
Vì mục tiêu của học phần **INS3044** là quản trị dự án CNTT và khả năng trình diễn 3 chức năng Prototype mượt mà, việc chọn kiến trúc **Web Tĩnh không cần cài SQL** giúp giảng viên bấm đúp file `.ZIP` hoặc truy cập **GitHub Pages** là chạy được ngay (loại trừ 100% rủi ro lỗi môi trường). *Đánh đổi:* Dữ liệu `localStorage` lưu cục bộ trên từng trình duyệt chứ chưa đồng bộ đa máy chủ thời gian thực, phù hợp với giới hạn Phạm vi đồ án.

---

## CHƯƠNG 5. KIỂM THỬ PROTOTYPE VÀ ĐÁNH GIÁ SO SÁNH BASELINE

### 5.1 Tóm tắt Kết quả Kiểm thử 8 Kịch bản Chức năng (Không Dùng Mã Kỹ thuật Phức tạp)
Để bảo đảm cả 3 chức năng vận hành tin cậy trước khi đóng gói `.ZIP` và đẩy GitHub Pages, nhóm đã chạy kiểm thử tự động trên lõi `app.js` &amp; `index.html` (Node VM) và ghi nhận **8/8 kịch bản đạt chuẩn (`ALL_TC01_TO_TC08_PASS`)**:

| STT | Kịch bản Kiểm thử Nghiệp vụ | Kết quả Quan sát Thực tế | Trạng thái |
| :---: | :--- | :--- | :---: |
| 1 | Từ chối ngày trả phòng không hợp lệ ($\le$ ngày nhận phòng) | Hiển thị cảnh báo lỗi ngày và không cho đặt phòng. | **Đạt** |
| 2 | Chặn đặt trùng lịch (*double-booking*) &amp; phòng đang bảo trì | Phòng `P101` (đã có đơn mẫu) và `P203` (bảo trì) bị khóa nút đặt. | **Đạt** |
| 3 | Xoay vòng nhận phòng ngay trong ngày khách trước trả phòng | Hợp lệ nhờ điều kiện nửa mở `[Check-in, Check-out)`. | **Đạt** |
| 4 | Đặt phòng &amp; xuất hóa đơn tự động (`&lt; 2 phút`, 2 đêm phòng Standard) | Tính chính xác `2.760.000đ` (gồm 10% VAT + 5% phí), tự động khóa phòng ngay. | **Đạt** |
| 5 | Tải lại trang (`F5`) kiểm tra bền vững dữ liệu | Đơn vừa tạo vẫn được lưu giữ nguyên trong `localStorage`. | **Đạt** |
| 6 | Thao tác Lễ tân (*Check-in, Check-out, Thu tiền &amp; KPI Doanh thu*) | Trạng thái cập nhật tức thì; KPI Doanh thu không cộng nhầm đơn hủy/chưa thu. | **Đạt** |
| 7 | Hủy đơn đặt phòng &amp; bật/tắt trạng thái bảo trì | Phòng hủy được mở trống trở lại; phòng bảo trì đổi trạng thái linh hoạt. | **Đạt** |
| 8 | Chức năng `Reset Demo Data` &amp; Chuyển đổi ngôn ngữ `VI ↔ EN` | Khôi phục sạch 12 phòng &amp; 2 đơn mẫu ban đầu; nhãn giao diện đổi ngữ chuẩn. | **Đạt** |

*(Lưu ý trung thực: Kết quả trên đã được xác minh tự động trên mã nguồn `app.js` &amp; `index.html`; nhóm thực hiện thêm lượt kiểm tra hiển thị trực quan cuối cùng trên Chrome/Edge và link GitHub Pages trước buổi bảo vệ).*

### 5.2 So sánh với Phương án Thủ công Ban đầu (*Baseline Comparison*)

| Tiêu chí So sánh | Quy trình Cũ (Điện thoại &amp; Excel) | Giải pháp Đề xuất (Prototype Aurora Grand Hotel) |
| :--- | :--- | :--- |
| **Thời gian xử lý &amp; xuất hóa đơn** | 10–15 phút/đơn (tính và gõ tay) | **Dưới 2 phút/đơn** (tính tự động + nút In Hóa đơn) |
| **Kiểm soát đặt trùng phòng** | Kiểm tra mắt thường, dễ sót | **Chặn 100% đặt trùng** theo khoảng nửa mở |
| **Theo dõi Lễ tân &amp; Doanh thu** | Tổng hợp rời rạc cuối ngày | **Bảng KPI &amp; Sơ đồ 12 phòng tức thì** |
| **Triển khai Demo / Nộp bài** | Không có web dùng thử | **Mở thẳng từ `.ZIP` hoặc link GitHub Pages (0 cài SQL)** |

---

## KẾT LUẬN, THÁCH THỨC QUẢN LÝ VÀ HƯỚNG PHÁT TRIỂN

### 6.1 Tổng kết &amp; Truy vết Mục tiêu (`SO1–SO3`)
- **Mục tiêu `SO1` (Quản trị PMO):** Đã hoàn tất trọn bộ hồ sơ WBS 3 cấp, Lịch CPM 480h (`2_Schedule_INS3044.xml`), RACI 360h, Ngân sách 60M &amp; S-Curve, 8 Rủi ro, Trello 18 thẻ, Google Sheet trực tuyến 2 tab và 14 Slide thuyết trình → **Đạt**.
- **Mục tiêu `SO2` (Prototype 3 Chức năng):** Hoàn thiện `docs/3_Prototype/` cho 4 hạng phòng (`P101–P403`), xử lý dưới 2 phút, chống trùng lịch, chạy không cần SQL → **Đạt**.
- **Mục tiêu `SO3` (Chất lượng &amp; Trình diễn):** Vượt qua `8/8` kịch bản kiểm thử chức năng, hỗ trợ song ngữ `VI/EN` và nút `Reset Demo Data` → **Đạt**.

### 6.2 Thách thức Quản lý &amp; Hướng Phát triển
1. **Chọn đúng trọng tâm kỹ thuật cho dự án PMO:** Tinh gọn sang Prototype Web Tĩnh chạy GitHub Pages giúp loại bỏ rào cản cài đặt môi trường khi nộp `.ZIP`, tập trung đúng vào giá trị Quản lý Dự án CNTT.
2. **Đồng bộ hóa liên tục:** Phối hợp kiểm tra chéo qua Google Sheet và Trello bảo đảm 0 sai lệch số liệu giữa các tài liệu.
3. **Hướng phát triển:** Khi thương mại hóa ở giai đoạn tiếp theo, khách sạn có thể kết nối trực tiếp bộ giao diện Luxury Boutique này với hệ thống máy chủ đa người dùng và cổng thanh toán trực tuyến thực tế.

---

## TÀI LIỆU THAM KHẢO &amp; PHỤ LỤC CÔNG BỐ SỬ DỤNG AI

**Tài liệu Tham khảo:**  
[1] Project Management Institute (PMI), *A Guide to the Project Management Body of Knowledge (PMBOK Guide)*, 7th Edition, 2021.  
[2] Học phần INS3044, *INS30344 - Final Project Information: Topic Selection, Deliverables and Grading Rubric*.  
[3] Mozilla Developer Network (MDN), *Web Storage API (`localStorage`) &amp; Responsive Web Design Documentation*.  
[4] GitHub, Inc., *GitHub Pages Documentation: Configuring a publishing source (`/docs` folder)*.

**Phụ lục — Tuyên bố Công bố Sử dụng AI (AI Usage Disclosure):**  
*Trong quá trình chuẩn bị báo cáo đồ án INS3044, nhóm tác giả (Kim Anh, Kim Ngân, Quỳnh Hương) có sử dụng công cụ AI ở vai trò trợ lý (co-pilot) để sắp xếp bố cục báo cáo, dựng các sơ đồ trực quan Mermaid/SVG, đối chiếu khớp số liệu với Google Sheet và gợi ý mã nguồn Prototype Web Tĩnh. Toàn bộ số liệu quản trị, công thức tính toán, kết quả kiểm thử và tài liệu nộp bài đều được nhóm trực tiếp kiểm tra, đánh giá và chịu trách nhiệm hoàn toàn về liêm chính học thuật trước giảng viên hướng dẫn.*
