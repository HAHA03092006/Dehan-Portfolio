# ShipSense · Kiểm thử

| Phạm vi | Minh chứng và giới hạn |
|---|---|
| Huấn luyện lại và ứng dụng gốc trong bản portfolio | [Hướng dẫn và kết quả](../source/README.md). Linux, 30 bài pytest, sáu bảng kết quả khớp từng byte, Streamlit và Chromium. |
| Đặc trưng lịch sử, thứ tự xếp hạng và bản web | [Lần chạy GitHub Actions trên Windows](https://github.com/HAHA03092006/Dehan-Portfolio/actions/runs/51841806277) dùng Python 3.12. Kiểm tra 11 bài pytest, ba ngày × ba hạn mức, bàn giao sau tải lại, xử lý, đặt lại và năm độ rộng. [Kịch bản](check_demo.py) · [cấu hình đã chạy trên nhánh kiểm thử riêng](windows.yml). |
| Nghiệp vụ | [Bằng chứng theo từng UAT](../business/uat-evidence.csv) trên Streamlit. [Bảng mô phỏng Jira](../business/evidence/board.txt) đã kiểm tra bộ lọc, chi tiết và tải CSV. |
| Thay đổi CR-01 | [Bốn kiểm tra thuật toán](../business/evidence/cr-01.txt) cùng [sáu bài kiểm tra phân bổ và tổng hợp](../insights/test_policy.py). Hai UAT vận hành CR-U01 và CR-U02 chưa chạy. |
| Bảng phân tích và Power BI | [Phương pháp kiểm tra](../insights/README.md). Web có 12 kịch bản, 27 bang và dự toán theo giả định nhập vào. Gói Power BI đã kiểm tra cấu trúc và liên kết dữ liệu. Hiển thị, làm mới và chạy DAX trong Power BI Desktop chưa được xác nhận. |

## Chạy nhanh trên Windows

Cài Python 3.12 có trình khởi chạy `py`. Mở `verify-windows.cmd` trong cửa sổ Command Prompt. Tệp lệnh tạo môi trường riêng, cài các gói và Chromium rồi chạy phần kiểm thử độc lập với CSV gốc. Cần mạng để tải các gói. Trình duyệt dùng dữ liệu thử ở địa chỉ nội bộ.

Để kiểm tra đủ 91 ngày, làm theo [hướng dẫn tái lập](../source/README.md). Để mở dự án Power BI, dùng [hướng dẫn Power BI Desktop](../insights/powerbi/README.md).
