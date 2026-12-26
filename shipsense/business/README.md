# ShipSense · Phân tích nghiệp vụ

Hồ sơ mô phỏng quyết định chọn đơn cuối ngày. Dữ liệu giao hàng đến từ Olist. Vai trò, quy trình, câu chuyện người dùng, phân kỳ và đề xuất CR-01 là giả định nghiên cứu. Chưa có phỏng vấn, nghiệm thu doanh nghiệp hay thay đổi trong hệ thống Jira thật.

| Mục đích | Tài liệu |
|---|---|
| Xem bài toán, kết quả và quyết định về CR-01 | [Case study hai trang](Case-study.pdf) · [HTML](Case-study.html) |
| Đọc mục tiêu, RACI, BPMN, ca sử dụng, BR, FR, NFR và AC | [BRD](BRD.pdf) · [HTML](BRD.html) |
| Xem ưu tiên, điều kiện hoàn tất, phân tích tác động và UAT | [Backlog và kiểm thử](Delivery.pdf) · [HTML](Delivery.html) |
| Tra cứu công việc và bằng chứng liên quan | [Bảng Jira mô phỏng](Jira-board.html) · [Backlog](backlog.csv) |
| Đối chiếu yêu cầu với kết quả | [Ma trận truy vết](traceability.csv) · [Bằng chứng UAT](uat-evidence.csv) |
| Chỉnh sửa sơ đồ | BPMN [hiện tại](diagrams/as-is.bpmn) và [đề xuất](diagrams/to-be.bpmn) · [Use Case](diagrams/use-case.svg) |

Các bản HTML chứa sẵn hình và dữ liệu để mở ngoại tuyến. Có thể chỉnh nội dung bằng trình soạn thảo văn bản và in lại với khổ A4, bật nền, tắt tiêu đề và chân trang mặc định của trình duyệt. Sơ đồ BPMN có tọa độ hiển thị, có thể sửa trong trình biên tập BPMN 2.0. Hình nhúng trong tài liệu là bản chụp tại lúc xuất.

## Phân biệt các phạm vi kiểm chứng

- **SS-101 đến SS-106** gắn với bản Streamlit. Mười UAT đối chiếu lần chạy của bản gốc. [Trích đoạn pytest](evidence/pytest.txt) và [Chromium](evidence/chromium.txt) đã lược đường dẫn máy và địa chỉ cục bộ. Bản mẫu web có bộ kiểm tra riêng, không dùng kết quả Streamlit để xác nhận bản mẫu.
- **SS-107 / CR-01** là thử nghiệm phân bổ theo bang. [Kết quả kiểm tra thuật toán](evidence/cr-01.txt) bao gồm ba ca dựng và đối chiếu thứ tự với bản gốc khi không dành trước lượt. Hai UAT nghiệp vụ CR-U01 và CR-U02 chưa chạy vì chưa tích hợp vào ca. Tệp đầu vào theo mã đơn đầy đủ không được công bố tại đây.
- **SS-108, SS-109** cần làm rõ trước phát triển. **SS-110** ngoài phạm vi. Các mục này chưa có AC hoặc UAT đã thực hiện.
- **Bảng Jira mô phỏng** chỉ đọc. [Kiểm tra trên Chromium](evidence/board.txt) xác nhận thao tác lọc, mở bằng chứng và tải CSV khớp tệp gốc. Chưa xác nhận ánh xạ với cấu hình Jira của một tổ chức cụ thể.

## Ánh xạ CSV cho dự án Jira thử

[jira-import.csv](jira-import.csv) dùng UTF-8, dấu phẩy và dấu nháy kép cho mô tả nhiều dòng. Tệp chứa cả 10 mục, gồm SS-110. Việc nhập phụ thuộc quyền và cấu hình của dự án đích.

| Cột | Cách ánh xạ |
|---|---|
| Summary | Tiêu đề. SS-101 đến SS-110 ở đầu tiêu đề là mã nội bộ để tra cứu. Jira tạo khóa công việc mới. |
| Issue Type | Story hoặc Task, đối chiếu với loại công việc có sẵn. |
| Priority | P0, P1, P2, P3 lần lượt tương ứng Highest, High, Medium, Low. |
| Description | Tình trạng mô phỏng, phụ thuộc, mục tiêu, nhu cầu, tiêu chí và kiểm chứng. |
| Labels | Nhãn chung `shipsense-portfolio`. |

Trạng thái và phụ thuộc được ghi dưới dạng văn bản. Không tự tạo liên kết, sprint, tài khoản hay trạng thái đã hoàn tất. Khi nhập thử, đối chiếu 10 mã tham chiếu, dấu tiếng Việt và mô tả nhiều dòng trong bước xem trước. Tránh nhập lại cùng tệp khi chưa kiểm tra trùng lặp.

## Tái kiểm tra từ thư mục gốc của portfolio

```bash
python business/evidence/check_cr.py
python business/evidence/check_board.py
```

Lệnh thứ nhất dùng thư viện chuẩn, chạy CR-T01 đến CR-T03. Để thêm CR-T04, truyền đường dẫn riêng tới `predictions.csv` của bản mô hình gốc làm đối số cuối. Lệnh thứ hai cần Playwright và Chromium, khởi chạy trình duyệt không giao diện và kiểm tra bảng công việc cục bộ. Không nhập dữ liệu vào Jira.

Dữ liệu tổng hợp và ảnh giao diện dùng [Brazilian E-Commerce Public Dataset by Olist](https://www.kaggle.com/datasets/olistbr/brazilian-ecommerce) theo [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/). Các phép biến đổi gồm chọn mẫu đã giao, tổng hợp, tạo nhãn, chấm điểm, rút gọn mã để hiển thị và so sánh nhóm.
