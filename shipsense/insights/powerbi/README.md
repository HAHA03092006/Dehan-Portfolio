# ShipSense · Power BI Desktop

Báo cáo dùng 324 dòng tổng hợp cấp bang nhận, mức kiểm tra và tỷ trọng dành trước. Dữ liệu lịch sử Olist gồm 19.643 đơn đủ điều kiện đặt trong quý II/2018, có 820 đơn trễ. Phân bổ theo bang là kịch bản thăm dò CR-01.

## Mở trên Windows

1. Giải nén **toàn bộ** gói vào đường dẫn ngắn, chẳng hạn `C:\ShipSense`. Giữ tệp `ShipSense.pbip` cạnh hai thư mục `ShipSense.Report` và `ShipSense.SemanticModel`.
2. Mở bằng Power BI Desktop bản cập nhật gần đây có hỗ trợ dự án PBIP và định dạng báo cáo PBIR. Nếu phiên bản đang dùng còn đặt các tùy chọn này ở **File → Options and settings → Options → Preview features**, bật Power BI Project và enhanced report format (PBIR) rồi khởi động lại.
3. Mở `ShipSense.pbip` qua **File → Open → Browse**. Khi mô hình chưa có dữ liệu trong bộ nhớ, chọn **Home → Refresh**. Truy vấn Power Query nhập bảng CSV đã nhúng vào `model.bim`. Không cần sửa đường dẫn máy, nhập tài khoản nguồn hoặc kết nối dịch vụ.
4. Để tạo một bản PBIX sau khi kiểm tra trên máy, chọn **Save As** và định dạng Power BI Desktop nếu bản Desktop hỗ trợ. Giữ nguyên dự án gốc để còn có thể đọc mã.

## Hai câu hỏi cho buổi phỏng vấn

**Kiểm tra bao nhiêu đơn mỗi ngày?** Ở trang *Năng lực kiểm tra*, so sánh ba mức 5%, 10% và 20% bằng biểu đồ. Bảng bên phải gồm 12 kịch bản. Chọn một hàng để xem các thẻ ở ngữ cảnh đó. Khi không có lựa chọn đơn, phép đo dùng mặc định 10% kiểm tra và 0% dành trước. Mỗi ngày đều làm tròn xuống số lượt.

**Hiệu quả theo bang có đồng đều?** Ở trang *Độ bao phủ*, chọn 10% kiểm tra, 0% dành trước rồi quan sát MG. Chuyển sang 25% dành trước và xem lại chênh lệch. Khi dùng trên các trang khác nhau, kiểm tra lại ngữ cảnh lọc của trang hiện tại.

| Phép đối chiếu | 10% kiểm tra, 0% dành trước | 10% kiểm tra, 25% dành trước |
| --- | ---: | ---: |
| Lượt kiểm tra | 1.925 | 1.925 |
| Suất dành trước | 0 | 443 |
| Ca phát hiện | 250 | 232 |
| Recall | 30,49% | 28,29% |
| Precision | 12,99% | 12,05% |
| Ca phát hiện theo gần hạn | 63 | 63 |
| Lượt kiểm tra tại MG | 1 | 83 |
| Ca trễ phát hiện tại MG trên 89 | 0 | 5 |

Khi sắp xếp theo bang, Recall để trống nếu số đơn trễ bằng 0. Đặc khu liên bang DF được tính như một đơn vị cùng cấp với 26 bang. Không cộng tổng đơn hoặc số ca trễ qua nhiều kịch bản vì chúng dùng chung tập đơn.

Mỗi ngày hệ thống dành trước một phần số lượt, chia theo tỷ trọng đơn đến mỗi bang bằng phương pháp phần dư lớn nhất. Trùng phần dư thì lấy mã bang tăng dần. Lấy đơn điểm cao nhất trong mỗi bang rồi lấp chỗ trống bằng thứ hạng toàn quốc sau khi loại đơn đã chọn. Chưa thể kết luận việc cảnh báo làm giảm giao trễ.

## Phạm vi xác minh

- Đã kiểm tra 28 tệp có khai báo lược đồ bằng 12 tài nguyên JSON Schema của Microsoft Fabric, gồm các tham chiếu lồng nhau. Đã kiểm tra các liên kết đường dẫn, tên trường, vị trí của 20 thành phần trên hai trang và đối chiếu CSV nhúng từng byte với bảng tổng hợp.
- Microsoft.AnalysisServices.Tabular 19.112.0 trên Linux đã đọc `model.bim`, xuất sang TMDL rồi đọc lại. Mô hình có một bảng, 11 cột, 15 phép đo. Bộ phân tích `@microsoft/powerquery-parser` 6.1.0 đã phân tích cú pháp truy vấn M thành công.
- **Chưa chạy Power BI Desktop trên Windows.** Các bước trên chưa kiểm tra hiển thị trực quan, làm mới dữ liệu hoặc thực thi DAX bằng Desktop. Dùng bảng đối chiếu làm tiêu chí kiểm tra tại máy. Nếu gặp lỗi, ghi lại phiên bản Desktop, bước gây lỗi và thông báo trước khi sửa.

Tham khảo [Power BI Desktop projects](https://learn.microsoft.com/en-us/power-bi/developer/projects/projects-overview), [định dạng báo cáo](https://learn.microsoft.com/en-us/power-bi/developer/projects/projects-report) và [mô hình ngữ nghĩa](https://learn.microsoft.com/en-us/power-bi/developer/projects/projects-dataset).

Nguồn [Brazilian E-Commerce Public Dataset by Olist](https://www.kaggle.com/datasets/olistbr/brazilian-ecommerce). Bảng dữ liệu phái sinh được tổng hợp, chấm điểm và mô phỏng 12 cách phân bổ, theo [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/). Không có mã đơn hay mã khách hàng trong báo cáo.
