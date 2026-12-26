# ShipSense · Tái lập từ dữ liệu Olist

Bản Streamlit chạy trên máy cá nhân với 91 ngày đặt hàng trong quý II/2018. Để chỉ xem luồng chọn đơn, ghi lý do và chuyển trưởng ca, có thể dùng [bản mẫu ba ngày](../prototype/index.html) ngay trên trình duyệt. [Hồ sơ nghiệp vụ](../business/README.md) giải thích yêu cầu và các ca nghiệm thu mô phỏng.

## 1. Chuẩn bị môi trường

Dùng Python 3.12 bản 64 bit. Mở cửa sổ lệnh trong thư mục `source`, cùng cấp với `app.py`. Các lệnh sau dùng môi trường riêng để giữ nguyên phiên bản thư viện của dự án khác.

**Windows, Command Prompt (cmd.exe)**

```bat
py -3.12 -m venv .venv
.venv\Scripts\activate.bat
set PYTHONUTF8=1
python -m pip install -r requirements.txt
```

**Linux hoặc macOS**

```sh
python3.12 -m venv .venv
. .venv/bin/activate
python -m pip install -r requirements.txt
```

SQLite đi kèm Python. [Danh sách phiên bản](requirements.txt) gồm NumPy, pandas, SciPy, joblib, scikit-learn, Streamlit và pytest. Chỉ cần Playwright nếu kiểm tra trình duyệt tự động.

## 2. Nạp dữ liệu và huấn luyện

Lấy bốn bảng từ [Brazilian E-Commerce Public Dataset by Olist](https://www.kaggle.com/datasets/olistbr/brazilian-ecommerce), giấy phép [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/). Tạo thư mục `data/raw` và chép nguyên các tệp gốc theo cấu trúc dưới đây. Giữ nguyên tên cột, thứ tự cột và dấu phân cách.

```text
source/
  app.py
  data/raw/
    olist_customers_dataset.csv
    olist_order_items_dataset.csv
    olist_orders_dataset.csv
    olist_sellers_dataset.csv
```

Chạy lần lượt trong môi trường đã kích hoạt.

```sh
python -m shipsense.pipeline
python scripts/do_nhay.py
python scripts/check_evidence.py
python -m pytest -q
python -m streamlit run app.py --server.address 127.0.0.1
```

Mở địa chỉ cục bộ hiện trong cửa sổ lệnh, thường là [http://127.0.0.1:8501](http://127.0.0.1:8501). Dùng `Ctrl+C` để dừng. Từ lần sau, chỉ cần kích hoạt môi trường và chạy lại lệnh Streamlit nếu vẫn giữ kết quả huấn luyện.

| Bước | Đầu ra và cách kiểm tra |
|---|---|
| Nạp và huấn luyện | `artifacts/olist.sqlite` chứa dữ liệu phân tích. `run.json` ghi phiên bản, mã SHA-256 của bốn tệp, seed và biến đầu vào. `model.joblib` chứa mô hình được chọn. |
| Đánh giá | `artifacts/metrics.csv` so sánh các cách chọn. `predictions.csv` chứa điểm và thông tin đối chiếu từng đơn. Streamlit đọc hai tệp này. |
| Độ nhạy | `scripts/do_nhay.py` tạo `coverage.csv` theo bang và `do_nhay.csv` từ 10.000 lần lấy mẫu lại 13 khối bảy ngày, giữ nguyên dự báo. |
| Đối chiếu | `scripts/check_evidence.py` so sánh sáu bảng với [bản tổng hợp tham chiếu](evidence/). Tệp có thể khớp giá trị dù dấu xuống dòng giữa các hệ điều hành khác nhau. |

Chỉ lưu nội bộ các thư mục `data/`, `artifacts/` và `var/`. Khi nạp lại, kết quả phân tích được cập nhật riêng với nhật ký nghiệp vụ `var/reviews.sqlite`. Để thử ca mới với nhật ký trống, đặt biến môi trường `SHIPSENSE_DB` trỏ tới một đường dẫn SQLite mới trước khi mở Streamlit.

## 3. Đọc kết quả như một quyết định vận hành

- [SQL chuẩn bị dữ liệu](sql/prepare.sql) gộp dòng hàng theo đơn rồi nối khách hàng và người bán. Từ 99.441 đơn gốc, có 96.470 đơn đã giao đủ mốc thời gian. Trong đó 6.534 đơn có ngày nhận sau ngày hẹn. Nhận trong ngày hẹn vẫn đúng hạn.
- [Đặc trưng theo tuyến](shipsense/features.py) lấy số ngày từ lúc đặt đến hạn trừ trung vị thời gian giao trên tuyến. Lịch sử chỉ tính đơn đã giao xong trước thời điểm đặt. Với nhiều bang gửi, dùng trung vị dài nhất. Nếu thiếu tuyến, dùng trung vị chung đã biết, hoặc 0 nếu chưa có lịch sử.
- [Huấn luyện](shipsense/pipeline.py) dùng 41.197 đơn đã giao trước 01/01/2018. Trên 16.782 đơn đặt và giao trong quý I/2018, so sánh Decision Tree và Random Forest, mỗi thuật toán có hai cấu hình có và không có số ngày dự phòng. Chọn theo số ca phát hiện ở 10%, nếu hòa lần lượt xét 5% và 20%. Random Forest có số ngày dự phòng tìm thấy 276 trong 1.158 ca trễ ở mức 10%.
- [Xếp hạng](shipsense/ranking.py) làm tròn xuống số lượt của từng ngày rồi xếp theo điểm chưa làm tròn từ cao xuống thấp. Khi bằng điểm, ưu tiên hạn sớm, thời điểm đặt sớm, sau cùng là mã đơn tăng dần. Trên 19.643 đơn đặt trong quý II/2018, hạn mức 10% tạo 1.925 lượt. Mô hình tìm thấy **250 trong 820 ca trễ**, tương ứng Recall 30,49% và Precision 12,99%. Quy tắc ưu tiên gần hạn tìm thấy 63 ca. Kỳ vọng khi chọn ngẫu nhiên là 80,52 ca.

Mẫu chỉ bao gồm đơn đã giao đủ thông tin. Việc loại các đơn quý I chưa giao xong khi chốt mô hình có thể khiến tập chọn mô hình thiên về tuyến nhanh. Số ca trễ xuất hiện trong danh sách ưu tiên chưa cho biết bao nhiêu ca có thể ngăn được nhờ can thiệp.

Xem [sơ đồ dữ liệu](evidence/erd.png), [SQL kiểm tra chất lượng](sql/quality.sql), [ví dụ tuyến nhiều bang gửi](sql/route_example.sql) và [quy tắc lưu bàn giao](sql/reviews.sql).

## 4. Kiểm tra độc lập

Sau khi huấn luyện, dùng các lệnh dưới đây để chạy Streamlit trong một phiên thử với SQLite tạm và kiểm tra bản mẫu tĩnh riêng.

```sh
python -m pip install playwright==1.62.0
python -m playwright install chromium
python scripts/check_ui.py
python ../validation/check_demo.py
```

Khi chưa có bộ Olist, có thể chạy riêng `python -m pytest -q tests/test_features.py tests/test_ranking.py` cùng `python ../validation/check_demo.py` sau khi cài các phụ thuộc tương ứng.

| Môi trường đã kiểm tra | Phạm vi ghi nhận |
|---|---|
| Linux, Python 3.12.14, SQLite 3.53.1 | 30 bài pytest đạt. Sáu bảng tổng hợp trùng từng byte với bản tham chiếu. Chromium kiểm tra phân trang, xuất CSV, lưu và bàn giao sau tải lại, hai phiên ghi cùng đơn và giao diện 390 px. |
| Windows, Python 3.12, [cấu hình kiểm thử](../validation/windows.yml) | 11 bài kiểm tra đặc trưng lịch sử và xếp hạng đạt. Bản mẫu tĩnh vượt qua kiểm tra Chromium với ba ngày, ba hạn mức, bàn giao và năm kích thước màn hình. Phạm vi này chưa gồm huấn luyện đầy đủ, Streamlit hoặc Power BI Desktop trên Windows. |

Để tái tạo các bảng phân bổ theo bang của CR-01, chạy `python ../insights/rebuild.py artifacts/predictions.csv` trong **bản sao** của bộ portfolio nếu muốn giữ lại báo cáo hiện có. Lệnh sẽ cập nhật các bảng tổng hợp, trang phân tích và dự án Power BI trong thư mục `insights`.
