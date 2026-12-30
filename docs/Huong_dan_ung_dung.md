# ShipSense | Hướng dẫn chạy và nghiệm thu ứng dụng

Ứng dụng mô phỏng một ca kiểm tra đơn Olist cuối ngày. Hai màn hình đánh giá cho phép đối chiếu kết quả tại Brazil và TP.HCM. Dữ liệu và điểm mô hình có trong gói đầy đủ. Nếu dùng bản mã nguồn chưa có bảng điểm, tạo kết quả theo README trước khi mở giao diện.

## 1. Khởi động trên Windows

Giải nén cả thư mục. Trong thư mục chứa `app.py`, mở Command Prompt và chạy lần lượt các lệnh sau với Python 3.12.

```bat
py -3.12 -m venv .venv
.venv\Scripts\python.exe -m pip install -r requirements.txt
.venv\Scripts\python.exe -m streamlit run app.py --server.address=127.0.0.1
```

Cần kết nối mạng khi tải thư viện lần đầu. Những lần mở sau chỉ cần lệnh cuối. Mở địa chỉ cục bộ được in trong cửa sổ lệnh, thường là `http://127.0.0.1:8501`. Dừng ứng dụng bằng **Ctrl+C**. Nếu cổng đã bận, thêm `--server.port=8502` vào cuối lệnh.

Trên macOS hoặc Linux, tạo môi trường với `python3.12 -m venv .venv`, sau đó thay `.venv\Scripts\python.exe` bằng `.venv/bin/python` trong hai lệnh tiếp theo.

![Màn hình kiểm tra đơn Olist](../figures/04_ung_dung.png)

## 2. Chạy thử một ca kiểm tra

1. Chọn **Kiểm tra đơn** trên thanh bên trái. Trên điện thoại, nhấn biểu tượng menu ở góc trái để mở thanh này. Mặc định ngày 15/05/2018 có 348 đơn đủ điều kiện. Mức 10% cho phép kiểm tra 34 đơn. Mỗi mức được làm tròn xuống riêng từng ngày.
2. Ô tìm kiếm hỗ trợ mã đơn, tên bang và ký hiệu tuyến. Mỗi trang hiển thị tối đa 8 dòng. Chọn một dòng, hoặc dùng phím **Tab** và **Enter** để mở phiếu. Mã đơn rút gọn trên bảng có 8 ký tự. Phiếu bên phải hiển thị mã đầy đủ, bản đồ tuyến bang gửi và bang nhận, ngày hẹn và dự phòng. Nhấn **Thông tin vận chuyển** để xem số mặt hàng, phí tính bằng real Brazil (BRL), trung vị và số đơn cùng tuyến. Bản đồ minh họa quan hệ giữa các bang, không mô tả hành trình GPS.
3. Đọc **Dự phòng** bằng cách lấy số ngày đến hạn trừ trung vị thời gian giao trên tuyến. Ví dụ, đơn hạng 2 ngày 15/05 có 29 ngày đến hạn và trung vị 31 ngày, nên dự phòng là -2 ngày. Nhân viên có thể đề nghị xác minh lịch bàn giao. Điểm hiển thị bằng điểm mô hình nhân 100 và làm tròn hai chữ số, dùng để xếp hạng. Không diễn giải thành xác suất đã hiệu chỉnh.
4. Chọn **Đã kiểm tra** hoặc **Chuyển trưởng ca**, nhập ghi chú rồi nhấn **Lưu kết quả** trước khi chuyển dòng. Chuyển trưởng ca bắt buộc có lý do. Mỗi lần lưu tạo một mục lịch sử có dấu thời gian UTC. Có thể chọn **Chưa kiểm tra** nếu cần mở lại đơn.
5. Nhấn biểu tượng mũi tên tròn **Tải lại trạng thái từ máy** và lọc **Chuyển trưởng ca** để xem những đơn cần hỗ trợ. Mở **Lịch sử kiểm tra** trên phiếu để xem các lần cập nhật. Mục **Nhật ký kiểm tra** liệt kê các thay đổi của danh sách ưu tiên theo ngày và hạn mức hiện tại. Chọn một bản ghi để mở lại phiếu. Bộ lọc chỉ thay đổi các dòng đang hiển thị, vẫn giữ thứ hạng ban đầu.
6. Nhấn **Xuất CSV** để tải toàn bộ danh sách ưu tiên của ngày và tỷ lệ đang chọn, bao gồm các dòng bị ẩn bởi bộ lọc. Tệp dùng UTF-8 có BOM, dấu phẩy phân cột, giữ nguyên điểm theo thang 0 đến 1. Cột `status`, `note`, `saved_utc` chứa lần ghi mới nhất. Nếu Excel gộp dữ liệu vào một cột, dùng **Data → From Text/CSV** và chọn dấu phẩy.

## 3. Đọc các màn hình đánh giá

| Màn hình | Phạm vi kiểm thử | Kết quả đối chiếu ở mức 10% |
|---|---|---|
| Olist · Brazil | 19.643 đơn đặt trong quý II/2018, trễ theo ngày | 1.925 lượt, ShipSense tìm được 242 đơn trễ, gần hạn tìm được 63, ngẫu nhiên kỳ vọng 80,52. |
| Xe dù · TP.HCM, Cuối ngày | 860 đơn của bộ Xe dù tại TP.HCM, trễ theo thời điểm hẹn | 64 lượt, mô hình tìm được 35 đơn trễ, gần hạn tìm được 37, ngẫu nhiên kỳ vọng 20,52. |
| Xe dù · TP.HCM, Trong ngày | Cùng mẫu, thêm một lượt sau mỗi 10 đơn mới trong ngày | 64 lượt, mô hình tìm được 33 đơn trễ, gần hạn tìm được 36, ngẫu nhiên kỳ vọng 21,93. |

**Recall** tính trên toàn bộ đơn trễ. **Precision** tính trên các đơn được chọn. Mô hình cho TP.HCM được huấn luyện riêng. Trên mẫu này, quy tắc gần hạn phát hiện nhiều đơn trễ hơn mô hình tại cả ba mức cuối ngày. Kịch bản trong ngày chỉ chạy ở mức 10%, xét các đơn chưa kiểm tra, chưa giao và chưa tới hạn ngay lúc xét. Hai bộ dữ liệu có tiêu chí trễ khác nhau. Chỉ số phát hiện không chứng minh hiệu quả can thiệp.

## 4. Kịch bản nghiệm thu theo đề xuất

| Mã | Cách thực hiện | Tiêu chí |
|---|---|---|
| NT01 | Nhấn nút lịch ngày đặt hàng, chọn **20/03/2017 · Minh họa** bên dưới lịch. Chuyển giữa 5%, 10%, 20%. | Trong 113 đơn, danh sách có 5, 11, 22 mã khác nhau tương ứng. Ngày này thuộc tập huấn luyện, chỉ dùng để thử chức năng. |
| NT02 | Chạy `test_ties_at_rank_11` trong tệp kiểm thử. Ba trường hợp tạo cùng điểm tại vị trí 11 và 12. | Giữ đơn có hạn sớm hơn. Nếu cùng hạn, giữ đơn đặt trước. Nếu cùng thời điểm đặt, chọn mã nhỏ hơn theo thứ tự từ điển. |
| NT03 | Với 10%, chọn đơn hạng 2 của ngày minh họa, chuyển trưởng ca khi để trống lý do. Sau đó nhập “Cần xác nhận lại lịch bàn giao với người bán.”, lưu và mở lại ngày này trong một phiên mới. | Lần đầu hiện cảnh báo và không ghi. Lần sau lưu trạng thái, lý do và hiển thị lại đúng trên phiếu. Dòng tương ứng ghi “Đã chuyển”. |
| NT04 | Xuất CSV sau NT03 và so sánh với danh sách. | Tệp có 11 dòng dữ liệu, đủ mã, trạng thái và ghi chú. Không chứa nhãn thực tế hoặc ngày giao thực tế. |

Để chạy kiểm thử tự động trên Windows, dùng `.venv\Scripts\python.exe -m pytest -q tests/test_app.py`. Các bài kiểm thử dùng cơ sở dữ liệu tạm độc lập, đối chiếu cả 91 ngày kiểm thử với bảng xếp hạng gốc và kiểm tra kết quả ở hai quốc gia. Để thử trực tiếp giao diện bằng Chromium, có thể dùng bộ kiểm thử tùy chọn sau. Tập lệnh tự tạo cổng cục bộ và cơ sở dữ liệu tạm, kiểm tra chức năng lọc, phân trang, lưu, tải CSV, đồ thị, nhật ký và bố cục trên nhiều kích thước màn hình. Playwright chỉ dùng khi chạy bộ thử trình duyệt.

```bat
.venv\Scripts\python.exe -m pip install playwright
.venv\Scripts\python.exe -m playwright install chromium
.venv\Scripts\python.exe tests/browser_smoke.py
```

## 5. Dữ liệu, lưu trữ và giới hạn

- Màn hình tác nghiệp chỉ đọc các cột đầu vào và điểm đã tính từ `outputs/scored_orders.csv` và `outputs/demo_2017-03-20.csv`. Các cột nhãn và ngày giao thực tế bị loại ngay lúc đọc. Màn hình kết quả đọc `outputs/policy_metrics.csv`, `outputs/daily_metrics.csv`, `vietnam/metrics.csv`, `vietnam/ranking.csv` và `vietnam/rolling.csv`. Biểu đồ đường cộng dồn số đơn trễ tìm được theo từng ngày có phát sinh đơn. Di chuột trên đồ thị để xem số liệu tính tới ngày được chọn.
- Lần mở đầu tạo `runtime/reviews.sqlite3` trong thư mục dự án. Giữ tệp này nếu muốn tiếp tục phiên trước. Để chạy buổi trình diễn sạch, dừng ứng dụng và đặt biến bằng `set SHIPSENSE_DB=runtime\buoi_demo_moi.sqlite3` trong Command Prompt trước khi mở lại. Chọn tên tệp mới để giữ nguyên lịch sử cũ.
- **Chuyển trưởng ca** ghi trạng thái cục bộ. Trưởng ca lọc cùng ngày và cùng tỷ lệ để xem đơn. Ứng dụng không gửi tin nhắn, chưa có đăng nhập hay phân quyền. Chỉ chạy trên máy tin cậy và dùng ghi chú mô phỏng, tránh dữ liệu cá nhân.
- Nếu ứng dụng báo thiếu tệp, kiểm tra việc giải nén đầy đủ và các thư mục `ui`, `outputs`, `vietnam`. Nếu không thể ghi SQLite, chọn thư mục có quyền ghi hoặc dùng `SHIPSENSE_DB` như trên.


## 6. Nguyên tắc giao diện và tài nguyên

- [IBM Carbon, Data table](https://www.carbondesignsystem.com/building-blocks/core/components/data-table/guidelines) gợi ý nhóm thao tác tìm, lọc và phân trang cạnh bảng. ShipSense giữ thứ tự ưu tiên khi người dùng tìm kiếm hoặc chuyển trang.
- [AfterShip Tracking](https://www.aftership.com/tracking) là nguồn tham khảo về cách đặt thông tin vận đơn và ngoại lệ giao hàng gần nhau. Người dùng ShipSense xem hạn, tuyến và thời gian dự phòng trên cùng phiếu trước khi lưu kết quả.
- Tệp [ghi nguồn tài nguyên](../ui/assets/README.md) liệt kê phông Inter và dữ liệu địa giới cấp bang của Natural Earth. Phông, biểu tượng và bản đồ đều tải từ thư mục dự án.
