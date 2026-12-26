# ShipSense · Ưu tiên kiểm tra đơn có nguy cơ giao trễ

[Hồ sơ IT BA](https://haha03092006.github.io/Dehan-Portfolio/shipsense/) · [English](https://haha03092006.github.io/Dehan-Portfolio/shipsense/?lang=en) · [Case study 2 trang](business/Case-study.pdf) · [Thử ca trực](https://haha03092006.github.io/Dehan-Portfolio/shipsense/prototype/) · [Bảng phân tích](https://haha03092006.github.io/Dehan-Portfolio/shipsense/insights/)

**Nguyễn Chí Cường · IT Business Analyst · Smart Logistics**

Mỗi ngày đội vận hành chỉ có thể kiểm tra 10% đơn. Nên chọn đơn nào và làm sao giữ được việc đã bàn giao khi ca thiếu người? Đây là phiên bản portfolio phát triển từ đồ án nhóm môn Khai thác dữ liệu. Quy trình và vai trò được mô phỏng. Dự án chưa triển khai tại Olist.

![Ca trực trên bản mẫu ShipSense](assets/shift.webp)

## Thử một quyết định

1. Mở [trang giới thiệu](index.html) rồi chọn **Thử một ca trực**. Trong bản tải về, giải nén trước khi mở trang. Có thể chạy `python -m http.server 8000 --bind 127.0.0.1` trong thư mục này rồi mở [trang cục bộ](http://127.0.0.1:8000/) để dùng bộ nhớ trình duyệt ổn định giữa các lần tải lại.
2. Chọn **15/05/2018**, **10%**. Trong 348 đơn, ca có 34 lượt. Tìm mã **914CCBB5** ở hạng 20, nhập lý do rồi chuyển trưởng ca.
3. Giảm xuống **5%**. Danh sách còn 17 đơn. Tại **Bàn giao**, kiểm tra lý do cũ, nhập kết luận và xác nhận. Quy tắc này liên kết SS-105 → FR-05 → AC-05 → UAT-07, UAT-08.
4. Mở **Đối chiếu lịch sử** để xem kết quả của ngày mẫu. Chọn **Bắt đầu lại** để xóa dữ liệu thử ở trình duyệt này. Vui lòng chỉ nhập nội dung giả lập.

Bản web dùng ba ngày mẫu đã chấm điểm. [Bản Streamlit](source/README.md) chạy trên máy cá nhân với đủ 91 ngày trong quý II/2018, có cơ sở dữ liệu SQLite và nhật ký riêng.

## Kết quả trên dữ liệu lịch sử

Kiểm thử trên 19.643 đơn đã giao đủ mốc ngày đặt trong quý II/2018, trong đó có 820 đơn trễ. Hạn mức áp dụng riêng cho từng ngày và làm tròn xuống. Mô hình Random Forest có đặc trưng số ngày dự phòng được chọn trên tập quý I trước khi đánh giá quý II.

| Hạn mức | Lượt | Gần hạn | Ngẫu nhiên, kỳ vọng | ShipSense | Recall | Precision |
|---|---:|---:|---:|---:|---:|---:|
| 5% | 938 | 35 | 39,3 | 151 | 18,41% | 16,10% |
| 10% | 1.925 | 63 | 80,5 | 250 | 30,49% | 12,99% |
| 20% | 3.889 | 96 | 162,5 | 373 | 45,49% | 9,59% |

Ở hạn mức 10%, xếp theo rủi ro tìm thêm 187 ca so với ưu tiên gần hạn. Vẫn còn 570 ca trễ ngoài danh sách. Muốn đo tác động lên tỷ lệ giao đúng hạn cần một thử nghiệm có ghi nhận hành động can thiệp và kết quả giao hàng.

**CR-01** đặt vấn đề về chênh lệch theo vùng. Dành trước 25% số lượt theo sản lượng từng bang giúp Minas Gerais tìm thêm 5 ca nhưng toàn mạng giảm 18 ca. Đây là phân tích thăm dò trên cùng kỳ. Cần thống nhất mục tiêu bao phủ và kiểm chứng trên giai đoạn mới trước khi đổi quy tắc. Hai UAT cho thay đổi này đang chờ tích hợp.

## Minh chứng theo kỹ năng

| Nội dung | Tài liệu |
|---|---|
| Phạm vi, bên liên quan, RACI, yêu cầu | [BRD](business/BRD.pdf) · [Danh mục nghiệp vụ](business/README.md) |
| Quy trình và tác nhân | [AS-IS](business/diagrams/as-is.svg) · [TO-BE](business/diagrams/to-be.svg) · [Use Case](business/diagrams/use-case.svg) · [BPMN chỉnh sửa được](business/diagrams/) |
| Truy vết và nghiệm thu | [User Story, AC, UAT, CR-01](business/Delivery.pdf) · [Ma trận](business/traceability.csv) · [10 ca UAT mô phỏng](business/uat-evidence.csv) |
| Ưu tiên và lập kế hoạch | [Bảng Jira mô phỏng](https://haha03092006.github.io/Dehan-Portfolio/shipsense/business/Jira-board.html) · [10 mục backlog](business/backlog.csv) · [CSV nhập thử](business/jira-import.csv) |
| Nguyên mẫu | [Luồng thao tác](design/user-flow.svg) · [12 màn hình và hướng dẫn tạo bản Figma](design/README.md) |
| So sánh chính sách và chi phí | [Bảng tương tác](insights/index.html) · [Power BI Project](insights/ShipSense-PowerBI.zip) · [Cách mở và giới hạn kiểm tra](insights/README.md) |
| SQL, xử lý dữ liệu và mô hình | [Hướng dẫn tái lập](source/README.md) · [ERD](source/evidence/erd.png) · [SQL](source/sql/) · [So sánh mô hình](source/evidence/metrics.csv) |
| Kiểm thử | [Phạm vi kiểm thử](validation/README.md) · [Kết quả Windows](https://github.com/HAHA03092006/Dehan-Portfolio/actions/runs/51841806277) |

## Nguồn và phạm vi chia sẻ

- [Brazilian E-Commerce Public Dataset by Olist](https://www.kaggle.com/datasets/olistbr/brazilian-ecommerce). Các bảng tổng hợp và trích đoạn đã xử lý, rút gọn mã đơn và bổ sung điểm mô hình được chia sẻ theo [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/). Dữ liệu gốc, nhật ký thử và mô hình đã huấn luyện nằm ngoài bản công khai.
- Tình huống, quyền hạn và quy trình là giả định phục vụ học tập. Kết quả kiểm thử mô phỏng không thay thế nghiệm thu doanh nghiệp. Mô phỏng tài chính yêu cầu người xem nhập giả định.
- Hình minh họa kho hàng và băng chuyền được tạo bằng AI. Ảnh giao diện chụp từ bản mẫu. Phông [Inter](assets/Inter-LICENSE.txt) đi kèm giấy phép.
