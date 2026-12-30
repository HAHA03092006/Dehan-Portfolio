# ShipSense | Tái lập thí nghiệm và chấm đơn mới

Mục tiêu là tìm được nhiều đơn sẽ giao trễ nhất trong số lượt kiểm tra có hạn. Mỗi đơn nhận một điểm từ dữ liệu sẵn có khi đặt hàng. Cuối từng ngày, hệ thống sắp xếp các đơn đặt trong ngày và chọn danh sách kiểm tra. Kết quả giao thực tế chỉ dùng để xác định mẫu hồi cứu, đánh giá và bổ sung lịch sử khi đơn đã giao.

## 1. Chạy lại từ nguồn

Dùng Python 3.12 và các phiên bản trong `requirements.txt`. Tại thư mục chứa tệp này, sau khi cài thư viện, chạy lần lượt

```text
python tools/fetch_olist.py
python -m src.shipsense.pipeline
python -m pytest -q tests/test_pipeline.py
```

Lệnh đầu tải và kiểm tra bốn bảng Olist. Lệnh thứ hai chạy SQL trong SQLite, tạo đặc trưng, huấn luyện bốn cấu hình, khóa lựa chọn, đánh giá, lưu mô hình và tạo ví dụ chấm đơn. Các tệp kết quả cùng tên được ghi lại. Lệnh sau kiểm tra dữ liệu, thứ tự thời gian, lịch sử tuyến, hạn mức, xử lý đồng điểm, các con số đã công bố và tính nhất quán khi chấm đơn chưa có nhãn. Sau khi có đủ bốn bảng, hai bước cuối chạy ngoại tuyến.

## 2. Nguồn và đơn vị quan sát

Nguồn là [Brazilian E-Commerce Public Dataset by Olist](https://www.kaggle.com/datasets/olistbr/brazilian-ecommerce), giấy phép [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/). Các bảng dẫn xuất đã được ghép, lọc, tổng hợp và bổ sung đặc trưng, nhãn cùng kết quả xếp hạng. Khi chia sẻ lại dữ liệu dẫn xuất, giữ thông tin nguồn và giấy phép này.

| Tệp trong `data/raw/` | Số dòng | Công dụng |
|---|---:|---|
| olist_orders_dataset.csv | 99.441 | Mã đơn, mã khách, thời điểm đặt, hạn giao và kết quả giao |
| olist_order_items_dataset.csv | 112.650 | Dòng hàng, người bán và phí vận chuyển |
| olist_sellers_dataset.csv | 3.095 | Bang người bán |
| olist_customers_dataset.csv | 99.441 | Bang người mua |

`sql/orders.sql` xử lý 96.478 đơn có trạng thái `delivered`. Tám đơn thiếu thông tin thời gian cần thiết. Mẫu còn 96.470 mã khác nhau, trong đó 6.534 đơn trễ. Thời điểm giữ nguyên theo đồng hồ trong tệp nguồn. Đơn nhận lúc 18 giờ trong ngày hẹn vẫn được coi là đúng hạn. Nhãn `late` bằng 1 khi **ngày** khách nhận lớn hơn ngày hẹn.

Một mã đơn xuất hiện một lần. SQL đếm toàn bộ dòng hàng và cộng phí vận chuyển bằng real Brazil (BRL) trên tất cả người bán trong đơn. Với 1.275 đơn có nhiều người bán, quy ước lấy bang của người bán có nhiều dòng hàng nhất, rồi chọn `seller_id` nhỏ nhất nếu hòa. Đây là xấp xỉ cho nơi gửi. Một đơn nhiều kiện có thể đi từ nhiều nơi khác nhau.

## 3. Đặc trưng và trình tự thời gian

Mỗi tuyến có hướng từ bang gửi tới bang nhận. Thời gian giao quan sát là ngày nhận trừ ngày đặt, tính theo ngày lịch. Khi xử lý đơn lúc *t*, chương trình chỉ cập nhật lịch sử bằng các lần giao có `delivered_at < t`. Hai sự kiện xảy ra đúng cùng giây không cung cấp thông tin cho nhau. Hai hàng đợi ưu tiên lưu hai nửa của phân phối thời gian giao để cập nhật trung vị sau mỗi lần giao.

| Biến | Cách tính hoặc ý nghĩa |
|---|---|
| `days_to_due` | Ngày hẹn trừ ngày đặt |
| `route_count` | Số đơn trước đó trên tuyến đã giao xong khi chấm |
| `route_median_days` | Trung vị số ngày giao của các đơn đó |
| `slack_days` | `days_to_due − route_median_days` |
| `risk_score` | Điểm lớp 1 do bộ phân lớp trả về, làm tròn ở chữ số thập phân thứ 12 |
| `risk_rank`, `due_rank` | Thứ hạng rủi ro và thứ hạng gần hạn, bắt đầu từ 1 trong từng ngày |

Khi tuyến chưa có lịch sử, dùng trung vị các đơn đã giao trên mọi tuyến. Nếu chưa có bất kỳ đơn nào giao xong, quy ước trung vị bằng 0. Có 641 đơn huấn luyện, 48 đơn xác thực và 24 đơn kiểm thử chưa có lịch sử tuyến. Giá trị dự phòng âm cho biết thời hạn ngắn hơn trung vị lịch sử. Ví dụ, nếu có 11 ngày tới hạn và trung vị giao là 13 ngày, số ngày dự phòng bằng −2.

Chỉ đưa vào mô hình bang gửi, bang nhận, số ngày đến hạn, số mặt hàng, phí vận chuyển và, tùy cấu hình, số ngày dự phòng. Mã đơn, thời điểm giao thực tế, trạng thái cuối cùng, số ngày giao thực tế và nhãn không phải biến dự báo. Bộ mã hóa one-hot chỉ học trên tập huấn luyện. Các mã bang chưa gặp khi huấn luyện được mã hóa thành dãy số 0 trong nhóm biến tương ứng.

| Tập | Tiêu chí | Đơn | Trễ | Chức năng |
|---|---|---:|---:|---|
| `train` | Giao trước 01/01/2018 | 41.197 | 1.765 | Ước lượng mô hình |
| `validation` | Đặt và giao trong quý I/2018 | 16.782 | 1.158 | Chọn cấu hình |
| `test` | Đặt trong quý II/2018, gồm cả đơn giao sau tháng 6 | 19.643 | 820 | Đánh giá sau khi chốt |
| `history` | Các đơn còn lại | 18.848 | 2.791 | Chỉ đóng góp lịch sử sau thời điểm giao, nếu có đơn đặt sau đó |

Mẫu khảo sát năm 2017 xét theo ngày đặt, bao gồm cả đơn giao trong năm sau. Đây là tập dùng để đối chiếu đề xuất, có giao nhau với tập huấn luyện. Ví dụ 113 đơn ngày 20/03/2017 dùng để kiểm tra chức năng. Điểm mô hình ở ví dụ này là kết quả chấm lại mẫu đã dùng huấn luyện.

## 4. Chọn mô hình và đo hiệu quả

Bốn cấu hình là tích của hai thuật toán với hai bộ biến đầu vào. Cây quyết định có độ sâu tối đa 7 và ít nhất 80 quan sát ở mỗi lá. Rừng ngẫu nhiên gồm 200 cây, độ sâu tối đa 14, ít nhất 20 quan sát ở mỗi lá và lấy ngẫu nhiên số biến bằng phần nguyên căn bậc hai của tổng số biến sau mã hóa tại mỗi lần chia. Cả hai dùng chỉ số Gini, không áp trọng số lớp và đặt `random_state=42`.

Tiêu chí chọn lần lượt là Recall@10%, Average Precision (AP) và ROC-AUC trên tập xác thực. Nếu cả ba bằng nhau thì giữ cấu hình đầu tiên theo thứ tự trong mã. Rừng ngẫu nhiên có số ngày dự phòng phát hiện 271 trong 1.158 đơn trễ, đạt 23,40% và được giữ nguyên khi đánh giá quý II. Điểm của các cấu hình khác trên quý II dùng để phân tích đóng góp của đặc trưng sau khi đã chốt lựa chọn. Cột `pr_auc` lưu AP bằng `average_precision_score` theo công thức tổng precision có trọng số là mức tăng recall.

Với *N* đơn đặt trong ngày và hạn mức *b* tính theo phần trăm, chọn *K = ⌊N × b / 100⌋*. Không chuyển phần dư sang ngày hôm sau. Nếu K bằng 0, ngày ấy không chọn đơn.

1. **Theo rủi ro** (`risk`). Xét điểm giảm dần. Nếu hòa, xét ngày hẹn sớm hơn, thời điểm đặt sớm hơn, rồi mã đơn tăng dần.
2. **Gần hạn** (`due`). Xét ngày hẹn, thời điểm đặt và mã đơn theo thứ tự tăng dần.
3. **Ngẫu nhiên** (`random`). Số đơn trễ kỳ vọng trong ngày là K nhân với tỷ lệ trễ của ngày. Cộng qua các ngày nên kết quả có thể lẻ. Phương pháp này sử dụng kỳ vọng toán học của việc lấy mẫu đều, không cần mô phỏng nhiều lần.

Precision bằng tổng số đơn trễ được chọn chia cho tổng lượt kiểm tra. Recall bằng tổng số đơn trễ được chọn chia cho toàn bộ đơn trễ. Lift chia số đơn trễ được chọn cho số trễ kỳ vọng khi lấy mẫu ngẫu nhiên cùng hạn mức mỗi ngày. Các tỷ lệ được tính trên tổng của kỳ đánh giá.

| Hạn mức quý II | Lượt | Rủi ro | Gần hạn | Ngẫu nhiên kỳ vọng | Precision theo rủi ro | Recall theo rủi ro |
|---:|---:|---:|---:|---:|---:|---:|
| 5% | 938 | 148 | 35 | 39,28 | 15,78% | 18,05% |
| 10% | 1.925 | 242 | 63 | 80,52 | 12,57% | 29,51% |
| 20% | 3.889 | 379 | 96 | 162,50 | 9,75% | 46,22% |

Với 10%, có 1.683 đơn được kiểm tra nhưng giao đúng hạn và 578 đơn trễ bị bỏ sót. So với gần hạn, cách dùng điểm phát hiện thêm 179 đơn trễ. Qua 91 ngày, cách này tốt hơn trong 60 ngày, bằng nhau trong 27 ngày và kém hơn trong 4 ngày. Thêm số ngày dự phòng giúp rừng ngẫu nhiên phát hiện thêm 14 đơn so với rừng dùng bộ biến cơ bản. Với cây đơn, số phát hiện giảm từ 197 xuống 190.

**Độ nhạy theo tuần.** Chênh lệch recall ở mức 10% giữa chính sách rủi ro và gần hạn là 21,83 điểm phần trăm. Chia quý II thành 13 tuần liên tiếp, lấy mẫu lại 13 tuần có hoàn lại trong mỗi lượt, bảo toàn cặp kết quả của hai chính sách trên cùng tuần. Với 10.000 lượt và hạt giống 42, các phân vị 2,5% và 97,5% là 17,05 và 28,43 điểm phần trăm. Phân tích thăm dò này chỉ phản ánh biến thiên khi lấy lại các tuần đã quan sát. Có ít khối và các tuần liền nhau có thể phụ thuộc nhau.

**Giới hạn.** Trong 20.627 đơn đủ điều kiện đặt quý I, có 3.845 đơn giao sau tháng 3, với 1.499 đơn trễ (38,99%). Quy tắc chỉ dùng nhãn đã biết cuối tháng 3 khiến mẫu xác thực thiên về đơn giao nhanh. Mẫu hồi cứu cũng chỉ chứa đơn cuối cùng giao thành công. Khi triển khai, cần đánh giá lại trên luồng đầy đủ, xác định cách xử lý đơn hủy, hoàn, thất lạc và theo dõi sự thay đổi của thời hạn cam kết. Điểm số phục vụ xếp hạng và chưa được hiệu chỉnh xác suất. Các kết quả ở Brazil chưa đủ để suy ra hiệu quả cho Việt Nam hay số đơn sẽ được cứu trễ nhờ can thiệp.

## 5. Chấm lô mới không có nhãn

```text
python -m src.shipsense.predict --input outputs/new_orders_example.csv --output outputs/predictions_example.csv --budget 10
```

Ví dụ chứa trọn 201 đơn ngày 01/04/2018 và chỉ có bảy cột. Để thử lô khác cùng miền dữ liệu, sao chép mẫu, thay các dòng và chỉ định đường dẫn đầu vào cùng tên tệp đầu ra mới. Chọn hạn mức 5, 10 hoặc 20. Thư mục đích phải tồn tại. Lệnh ghi đè CSV đầu ra nếu đã có.

| Cột bắt buộc | Dạng dữ liệu |
|---|---|
| `order_id` | Mã duy nhất, bắt đầu bằng chữ hoặc số ASCII, cho phép thêm dấu gạch dưới và gạch nối |
| `purchase_at` | Giờ địa phương dạng `YYYY-MM-DD HH:MM:SS`, từ 01/04/2018 |
| `due_date` | Ngày hẹn dạng `YYYY-MM-DD`, từ ngày đặt trở đi |
| `origin_state`, `destination_state` | Hai mã bang Brazil viết hoa, ví dụ SP và RJ |
| `item_count` | Số nguyên dương |
| `freight_value` | Tổng phí vận chuyển BRL không âm, dùng dấu chấm thập phân |

Chương trình nạp `models/selected.joblib` và chỉ đọc các trường lịch sử cần thiết trong `outputs/features.csv.gz`. Mọi mã xuất hiện trong lô đầu vào bị loại khỏi lịch sử trước khi quét sự kiện giao theo thời gian. Các ngày bên trong một lô nhiều ngày không cập nhật kết quả giao cho nhau. Để mô phỏng trực tuyến chính xác, chấm trọn một ngày mỗi lần với lịch sử đã cập nhật. Dữ liệu Olist đóng băng ở năm 2018 nên đơn mới hơn chỉ có thể dùng cho mục đích minh họa. Chỉ nạp mô hình joblib từ nguồn tin cậy.

Tệp kết quả có một dòng mỗi đơn. Lọc `selected = 1` để lấy danh sách ưu tiên. Với ví dụ mặc định, đúng 20 đơn được chọn. Bài kiểm thử đối chiếu đặc trưng, điểm số và thứ hạng của cả 201 đơn với dữ liệu hồi cứu, không cần cung cấp ngày nhận hoặc nhãn của các đơn này.

## 6. Tra cứu tệp kết quả

| Tệp trong `outputs/` | Nội dung |
|---|---|
| `audit.json`, `splits.csv` | Số dòng nguồn, biến, phiên bản, quy mô và biên thời gian từng tập |
| `features.csv.gz` | Bảng đầy đủ 96.470 dòng, có thể đọc bằng `pandas.read_csv` trực tiếp |
| `model_metrics.csv` | Bốn cấu hình trên hai kỳ, cột `selected` đánh dấu cấu hình được chọn |
| `policy_metrics.csv`, `daily_metrics.csv` | Tổng theo kỳ và chi tiết từng ngày. Cột rủi ro trống ở khảo sát năm 2017 |
| `diagnostics.json` | Thiên lệch xác thực, kết quả theo tháng, so sánh theo ngày và phân tích theo tuần |
| `scored_orders.csv` | 19.643 đơn kiểm thử đã xếp hạng cùng nhãn để đối chiếu |
| `demo_2017-03-20.csv` | Tình huống kiểm thử chức năng trong mẫu huấn luyện |
| `new_orders_example.csv`, `predictions_example.csv` | Lô đơn chưa có nhãn và kết quả chấm bằng mô hình đã lưu |

## 7. Danh sách trùng nhau và thời gian cảnh báo

Sau hai thí nghiệm, lệnh `python tools/sensitivity.py` tạo hai bảng trong `outputs`. Tệp `policy_overlap_10.csv` tách những đơn được cả hai chính sách chọn, chỉ một chính sách chọn hoặc cả hai cùng bỏ qua ở mức 10%. Với Olist, 5 đơn trễ xuất hiện trong cả hai danh sách, 237 chỉ xuất hiện khi dùng mô hình và 58 chỉ xuất hiện khi dùng gần hạn. Mức tăng ròng là 179 đơn.

Tệp `vn_warning_time.csv` dùng danh sách trong ca đã cố định, không cấp lượt thay thế nếu cảnh báo quá muộn. Tại các mốc cần tối thiểu 0, 15, 30 và 60 phút trước giờ hẹn, mô hình phát hiện đúng lần lượt 33, 31, 29 và 25 đơn. Quy tắc gần hạn đạt tương ứng 36, 32, 28 và 21. Đây là phân tích độ nhạy sau kiểm thử. Không dùng kết quả để chọn lại mô hình hoặc suy ra số đơn thực sự tránh được việc giao trễ.
