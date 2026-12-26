# ShipSense · Quyết định phân bổ lượt kiểm tra

[Mở bảng phân tích](index.html) · [Tải dự án Power BI](ShipSense-PowerBI.zip) · [Hướng dẫn Power BI Desktop](powerbi/README.md)

Người phụ trách ca có thể kiểm tra bao nhiêu đơn mỗi ngày? Việc dành lượt cho các bang ít được kiểm tra sẽ ảnh hưởng thế nào đến toàn mạng lưới? Bảng phân tích mô phỏng 12 cách phân bổ trên cùng 19.643 đơn đủ điều kiện trong 91 ngày của quý II/2018, gồm 820 đơn trễ. Có thể mở trực tiếp tệp HTML khi ngoại tuyến.

## Thử một quyết định

1. Chọn **10% kiểm tra, 0% dành trước**. Xếp theo điểm rủi ro tìm thấy 250 ca trễ trong 1.925 lượt, so với 63 ca theo hạn gần nhất. Riêng Minas Gerais (MG) chỉ có một lượt kiểm tra và bỏ sót cả 89 ca trễ.
2. Giữ mức 10%, đổi sang **25% dành trước**. MG có 83 lượt kiểm tra và tìm thấy 5 ca. Toàn mạng còn 232 ca, giảm 18 ở cùng công suất. Đây là kết quả thăm dò của đề xuất CR-01. Nên thống nhất mục tiêu bao phủ với trưởng ca rồi kiểm chứng trên giai đoạn khác trước khi đổi quy tắc.
3. Mở [mô phỏng tài chính](index.html#cba). Nhập chi phí, tổn thất tránh được và tỷ lệ can thiệp thành công để so sánh ba mức công suất. Dữ liệu Olist không cho biết các giá trị này. Kết quả chỉ có ý nghĩa theo giả định đã nhập. Việc phát hiện một ca trễ chưa chứng minh đội vận hành ngăn được ca đó.

## Cách tính

Mỗi ngày lấy phần nguyên của số đơn nhân với mức kiểm tra 5%, 10% hoặc 20%. Tiếp tục lấy phần nguyên của số lượt nhân với tỷ trọng dành trước 0%, 25%, 50% hoặc 100%. Vì làm tròn xuống hằng ngày, ở kịch bản thứ hai có 443 lượt dành trước trong quý.

[Quy tắc CR-01](policy.py) chia số lượt dành trước theo tỷ trọng đơn đến từng bang bằng phương pháp phần dư lớn nhất. Khi bằng dư, ưu tiên mã bang tăng dần. Lấy đơn điểm cao nhất từng bang rồi bổ sung các đơn chưa chọn theo xếp hạng toàn quốc. Thuật toán chọn đơn không nhận nhãn giao trễ.

- [Tổng hợp](data/summary.csv) có một dòng cho mỗi kịch bản. [Chi tiết](data/states.csv) có 324 dòng cho 26 bang và đặc khu liên bang DF.
- `rate` và `share` là hai tỷ lệ tính theo phần trăm. `orders` và `late` đếm số đơn và số ca trễ. `checked`, `hits` và `reserved` đếm lượt kiểm tra, ca trễ tìm thấy và lượt dành trước.
- `near_checked` và `near_hits` dùng quy tắc hạn gần nhất. `random_hits` là kỳ vọng khi chọn ngẫu nhiên cùng số lượt trên toàn mạng theo ngày, nên có thể là số thập phân.
- Recall bằng `hits / late`, Precision bằng `hits / checked`. Không tính tỷ lệ khi mẫu số bằng 0. Khi tổng hợp nhiều bang, cộng tử số và mẫu số trước khi chia. Không cộng các kịch bản khác nhau vì dùng chung tập đơn.

## Tạo lại và kiểm tra

Chạy bằng Python 3.12 từ thư mục `insights`. Lệnh sau dùng dữ liệu tổng hợp sẵn, cập nhật nội dung HTML, tạo lại dự án Power BI và gói ZIP. Sao lưu trước nếu đã chỉnh trực tiếp các tệp đầu ra.

```sh
python rebuild.py
python -m unittest test_policy -v
python verify_powerbi.py
```

Để tính lại cả hai bảng CSV từ đầu, chạy [quy trình huấn luyện](../source/README.md), sau đó chạy `python rebuild.py ../source/artifacts/predictions.csv` thay cho `python rebuild.py`. Bản công khai chỉ chứa các bảng tổng hợp trong thư mục này. Giữ tệp dự đoán cấp đơn trên máy riêng.

Có thể chạy thêm các phép kiểm tra sau. Tùy chọn `--schemas` tải lược đồ chính thức từ Microsoft.

```sh
python -m pip install playwright==1.62.0 "jsonschema>=4.18,<5" referencing
python -m playwright install chromium
python verify_web.py
python verify_powerbi.py --schemas
```

## Phạm vi đã xác minh

- Đạt sáu ca kiểm thử quy tắc và tổng hợp. Tính lại từ tệp dự đoán của lần huấn luyện độc lập cho hai CSV, HTML và ZIP khớp từng byte với bản bàn giao trong cùng môi trường.
- Chromium đã kiểm tra 12 kịch bản, danh sách 27 đơn vị, năm độ rộng từ 320 đến 1.440 px và các trường hợp hòa vốn, thiếu dữ liệu, chi phí bằng 0, tỷ lệ không hợp lệ. Các giá trị kiểm thử tài chính chỉ dùng để kiểm công thức.
- Cả 31 tệp trong ZIP khớp với thư mục dự án. Đã kiểm tra 28 tệp theo 12 lược đồ Microsoft Fabric, liên kết giữa báo cáo và dữ liệu, bố trí 20 thành phần trên hai trang, tên trường và 15 phép đo. CSV nhúng khớp với bảng chi tiết.
- **Chưa chạy Power BI Desktop trên Windows.** Cần mở, làm mới, kiểm tra hiển thị và đối chiếu kết quả DAX theo [bảng kiểm trong gói](powerbi/README.md). Phần tính chi phí và lợi ích nằm trên web.

Nguồn [Brazilian E-Commerce Public Dataset by Olist](https://www.kaggle.com/datasets/olistbr/brazilian-ecommerce). Dữ liệu phái sinh sau khi chấm điểm, phân bổ và tổng hợp theo [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/).
