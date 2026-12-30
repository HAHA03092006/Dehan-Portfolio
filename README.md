# ShipSense · Ưu tiên kiểm tra đơn có nguy cơ giao trễ

Mỗi ngày chỉ đủ người kiểm tra 10% đơn mới. Chọn theo hạn giao hay theo điểm rủi ro sẽ tìm được nhiều đơn trễ hơn? ShipSense đặt hai cách chọn vào cùng một hạn mức, đối chiếu trên Olist tại Brazil và huấn luyện lại với dữ liệu giao hàng theo giờ tại TP.HCM.

![Giao diện kiểm tra đơn, tuyến vận chuyển và phiếu xử lý](figures/04_ung_dung.png)

## Mở bản trình diễn

Dùng **nhánh `shipsense-uth`** của đồ án. Tải [ZIP của đúng nhánh](https://github.com/HAHA03092006/Dehan-Portfolio/archive/refs/heads/shipsense-uth.zip) rồi giải nén. Trên Windows có Python 3.12, mở `CHAY_SHIPSENSE.cmd`. Lần đầu cần mạng để cài thư viện. Hoặc dùng các lệnh sau trong thư mục chứa `app.py`.

```sh
python -m venv .venv
# Windows (cmd.exe)
.venv\Scripts\activate.bat
# macOS hoặc Linux dùng dòng sau thay cho lệnh kích hoạt trên
# source .venv/bin/activate
python -m pip install -r requirements.txt
python -m streamlit run app.py --server.address=127.0.0.1
```

**Thử trong một phút.** Mở ngày 20/03/2017. Hạn mức 10% cho phép kiểm tra 11 trong 113 đơn. Chọn đơn thứ hai, chọn “Chuyển trưởng ca”, nhập lý do và lưu. Mở nhật ký rồi xuất CSV. Đổi hạn mức thành 5% hoặc 20% để kiểm tra quy mô danh sách. Xem thêm [hướng dẫn thao tác](docs/Huong_dan_ung_dung.md).

Dữ liệu mẫu đã được chấm điểm. Ứng dụng chạy trên máy cá nhân và ghi lịch sử vào SQLite tại `runtime/`. Chỉ dùng ghi chú mô phỏng. Tính năng chuyển trưởng ca lưu trạng thái tại máy, chưa gửi thông báo bên ngoài.

## Kết quả trên hai tập kiểm thử

| Kịch bản ở hạn mức 10% | Số đơn | Số đơn trễ | Lượt kiểm tra | Trễ phát hiện theo hạn | Trễ phát hiện theo mô hình |
|---|---:|---:|---:|---:|---:|
| Olist, xếp hạng cuối ngày | 19.643 | 820 | 1.925 | 63 | **242** |
| TP.HCM, xếp hạng cuối ngày | 860 | 283 | 64 | **37** | 35 |
| TP.HCM, mở lượt sau mỗi 10 đơn mới | 860 | 283 | 64 | **36** | 33 |
| TP.HCM, cùng các lượt trong ca và phải báo trước ít nhất 60 phút | 860 | 283 | 64 | 21 | **25** |

Số lượt được làm tròn xuống riêng theo ngày. Olist tính trễ theo ngày, Xe dù tính theo thời điểm. Ba dòng TP.HCM dùng cùng một mẫu. Với ngưỡng giả định 60 phút, chỉ tính các cảnh báo đúng còn đủ thời gian xử lý. Cần kiểm chứng ngưỡng này trên ca thực tế. Kết quả đo số đơn trễ phát hiện được, chưa đo số lần giao trễ có thể ngăn chặn.

![So sánh chính sách ở TP.HCM](figures/06_viet_nam.png)

## Tái lập từ dữ liệu

Dùng một bản sao sạch vì các lệnh huấn luyện sẽ ghi lại các bảng kết quả. Chạy từ thư mục gốc với môi trường Python 3.12 đã kích hoạt.

```sh
python -m pytest -q tests/test_app.py
python tools/fetch_olist.py
python tools/reproduce.py
python -m src.shipsense.predict
```

Nếu Kaggle yêu cầu đăng nhập, tải [Olist v2](https://www.kaggle.com/datasets/olistbr/brazilian-ecommerce/versions/2) và thay lệnh tải bằng `python tools/fetch_olist.py --archive "duong-dan/olist.zip"`. Công cụ đối chiếu kích thước và SHA-256 của bốn CSV. Lệnh `reproduce.py` chạy hai thí nghiệm, tạo bảng, biểu đồ và chạy bộ kiểm thử. Mô hình được tạo tại máy. Có thể chạy riêng `python vietnam/experiment.py` không cần tải Olist.

| Thành phần | Vị trí |
|---|---|
| Truy vấn và quy tắc chọn mẫu | [SQL](sql/orders.sql) · [Phương pháp Olist](methodology.md) |
| Đặc trưng lịch sử, huấn luyện và chấm lô mới | [src/shipsense](src/shipsense) |
| Dữ liệu rút gọn, xử lý và mô phỏng trong ca | [Thực nghiệm tại TP.HCM](vietnam/README.md) |
| Xử lý phiếu, bộ lọc và hình ảnh giao diện | [app.py](app.py) · [ui](ui) |
| Sơ đồ quy trình có thể chỉnh sửa | [BPMN](docs/BPMN) |
| Đối chiếu số liệu | [Olist](outputs/policy_metrics.csv) · [Xe dù](vietnam/metrics.csv) · [Thời gian cảnh báo](outputs/vn_warning_time.csv) |
| Kiểm thử | [Pytest và thử nghiệm trình duyệt](tests) |

## Nguồn và phạm vi chia sẻ

- [Brazilian E-Commerce Public Dataset by Olist](https://www.kaggle.com/datasets/olistbr/brazilian-ecommerce) của Olist. Dữ liệu dẫn xuất và hình minh họa từ dữ liệu được chia sẻ theo [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/). Nhóm đã ghép, lọc, tổng hợp, bổ sung đặc trưng và xếp hạng. Mã đơn mẫu chỉ giữ 12 ký tự đầu. Bảng gốc và mô hình đã huấn luyện nằm ngoài kho.
- [Xe dù, phiên bản 6](https://www.kaggle.com/datasets/hunhquanglc/xe-d-ho-chi-minh-city-delivery-service-dataset/versions/6) của Huỳnh Quang Lộc, theo [Apache 2.0](vietnam/LICENSE-XE-DU.txt). Bản rút gọn thay mã đơn và mã vùng, bỏ tên, địa chỉ, tọa độ và định danh người giao. Xem [mô tả thay đổi](vietnam/NOTICE.txt).
- [Nguồn phông chữ và bản đồ](ui/assets/README.md). Tham khảo cách tổ chức bảng của [IBM Carbon](https://carbondesignsystem.com/components/data-table/usage/) và trạng thái vận chuyển của [AfterShip](https://www.aftership.com/tracking).
