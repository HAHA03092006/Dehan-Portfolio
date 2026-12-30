# ShipSense tại TP.HCM | Thử nghiệm trên đơn giao hàng Xe dù

**Kết quả chính.** Trong 64 lượt kiểm tra trên dữ liệu tháng 7 và một phần tháng 8/2024, quy tắc ưu tiên đơn gần hạn nhất tìm được 37 đơn giao muộn. Rừng ngẫu nhiên tìm được 35 đơn, còn chọn ngẫu nhiên có kỳ vọng 20,52 đơn. Khi mô phỏng kiểm tra ngay trong ca, hai phương án lần lượt tìm được 36 và 33 đơn. Với chênh lệch nhỏ này, nhóm đề xuất dùng quy tắc gần hạn làm mốc đối chứng tại TP.HCM, tiếp tục thử nghiệm mô hình trước khi thay đổi quy trình.

## 1. Dữ liệu và cách hiểu chữ “trễ”

Huỳnh Quang Lộc giới thiệu [Xe dù - Ho Chi Minh City delivery service Dataset, phiên bản 6](https://www.kaggle.com/datasets/hunhquanglc/xe-d-ho-chi-minh-city-delivery-service-dataset/versions/6) là lịch sử các đơn giao thành công của dịch vụ Xe dù tại TP.HCM. Bản cập nhật ngày 16/09/2024 có 2.403 đơn riêng biệt. Tệp nguồn có ba mốc giờ, loại dịch vụ, quãng đường, khối lượng và thông tin hai đầu tuyến. Vì có thể đối chiếu từng đơn với giờ dự kiến, nhóm chọn bộ này cho thí nghiệm độc lập tại Việt Nam. Phạm vi suy luận giới hạn ở một đơn vị giao hàng với tập đơn đã hoàn tất.

| Bước kiểm tra | Số đơn bị loại | Còn lại |
|---|---:|---:|
| Mã riêng biệt, trạng thái thành công | 0 | 2.403 |
| Thiếu giờ dự kiến | 105 | 2.298 |
| Thiếu giờ giao thực tế | 8 | 2.290 |
| Giờ dự kiến bằng hoặc trước giờ tạo | 3 | 2.287 |

Đổi giờ từ UTC sang giờ Việt Nam, cộng 7 giờ trước khi xác định ngày. Trong 2.287 đơn được tạo từ 05/07/2023 đến 23/08/2024, có 460 đơn (20,11%) giao sau **thời điểm** dự kiến. Chỉ 18 đơn (0,79%) đến sau **ngày** dự kiến. Nhiều đơn thuộc dịch vụ 3h và 5h. Nếu chỉ xét ngày như trên Olist, trường hợp hẹn 14 giờ và nhận 16 giờ cùng ngày sẽ bị bỏ qua.

Biến đích bằng 1 khi `deliveredAt > expectedDeliveryTime`, bằng 0 nếu giao đúng hoặc trước mốc đó. Giá trị dự kiến được xem như mốc so sánh. Nguồn chưa xác nhận đây là cam kết hợp đồng hay mốc ban đầu chưa từng cập nhật. Mô hình giả định giờ dự kiến, quãng đường, khối lượng và dịch vụ đã biết khi tạo đơn. Cần kiểm tra lịch sử các phiên bản trước khi dùng cho một quyết định thật. Tỷ lệ trễ của Xe dù và Olist đo hai khái niệm khác nhau nên không dùng để xếp hạng chất lượng hai thị trường.

## 2. Cách tổ chức thí nghiệm

| Mẫu | Điều kiện theo giờ Việt Nam | Đơn | Trễ theo giờ | Trễ theo ngày |
|---|---|---:|---:|---:|
| Huấn luyện | Đã giao trước 01/04/2024 | 820 | 99 | 11 |
| Chọn mô hình | Tạo và giao trong quý II/2024 | 605 | 78 | 0 |
| Lịch sử bổ sung | Tạo quý II, giao trong tháng 7 | 2 | 0 | 0 |
| Kiểm thử | Tạo từ 01/07 đến hết dữ liệu ngày 23/08/2024 | 860 | 283 | 7 |

Hai đơn giao qua mốc chia kỳ chỉ bổ sung lịch sử từ khi đã giao xong. Các đơn trong cùng kỳ cũng cập nhật lịch sử theo nguyên tắc này. Toàn bộ việc huấn luyện và chọn mô hình dùng các mốc trước 01/07/2024. Không hiệu chỉnh tham số trên 860 đơn kiểm thử.

**Đặc trưng.** Điểm gửi và điểm nhận được gom riêng theo ô lưới 0,05 độ, sau đó thay bằng mã. Một tuyến là cặp có hướng từ ô gửi đến ô nhận. Đây là cách xấp xỉ khu vực giao hàng trong đô thị, không biểu diễn chính xác đường đi. Đầu vào cơ bản gồm hai mã ô, dịch vụ, nhóm quãng đường, khối lượng, giờ tạo, thứ trong tuần và số giờ từ tạo đến hạn. Nguồn chưa ghi đơn vị quãng đường và khối lượng trong bảng mô tả, nên nhóm giữ thang khối lượng gốc và chia quãng đường thành các khoảng 500 đơn vị gốc. Biến phân loại được mã hóa one-hot, cho phép gặp giá trị mới khi kiểm thử.

**Giờ dự phòng.** Từ số giờ đến hạn, trừ trung vị thời gian từ tạo đến giao của các đơn đã giao xong trước thời điểm tạo đơn đang xét. Chỉ dùng trung vị theo tuyến khi có ít nhất 5 quan sát. Nếu chưa đủ thì lần lượt dùng trung vị cùng dịch vụ có ít nhất 5 quan sát, trung vị chung hoặc 0 khi lịch sử trống. Trong kỳ kiểm thử, 707 đơn dùng trung vị theo tuyến, còn 153 đơn dùng trung vị theo dịch vụ. Việc tính lịch sử không dùng giờ giao của chính đơn đang chấm điểm.

**Hai thuật toán.** Cây quyết định sâu tối đa 5 tầng với ít nhất 20 quan sát mỗi lá. Rừng gồm 200 cây sâu tối đa 10 tầng, ít nhất 5 quan sát mỗi lá. Cả hai dùng hạt giống 42. Mỗi thuật toán chạy hai lần để xác định đóng góp của giờ dự phòng. Các tham số là lựa chọn của thí nghiệm cho mẫu nhỏ. Điểm xếp hạng chưa qua hiệu chỉnh xác suất.

| Cấu hình | Số đơn trễ phát hiện trong 25 lượt chọn mô hình | Average precision khi chọn | Số đơn trễ phát hiện trong 64 lượt kiểm thử | ROC AUC kiểm thử |
|---|---:|---:|---:|---:|
| Cây cơ bản | 5 | 0,1719 | 25 | 0,6071 |
| Cây có giờ dự phòng | 5 | 0,1754 | 31 | 0,5736 |
| Rừng cơ bản | 8 | 0,2467 | 33 | 0,6089 |
| Rừng có giờ dự phòng | 8 | 0,2484 | 35 | 0,6362 |

Chọn cấu hình có Recall@10% cao nhất trên tập chọn mô hình. Khi hòa, ưu tiên Average Precision rồi ROC AUC lớn hơn. Cả hai rừng đều phát hiện 8/78 đơn trễ. Rừng có giờ dự phòng nhỉnh hơn về Average Precision nên được giữ nguyên để kiểm thử. Rừng này tìm thêm 2 đơn trễ so với rừng cơ bản trong kỳ kiểm thử. Số lượt ít và khoảng cách nhỏ nên cần kiểm chứng trên đợt dữ liệu khác.

## 3. So sánh trong cùng ngân sách

Với ngày có n đơn, chọn phần nguyên của n nhân tỷ lệ kiểm tra. Ưu tiên điểm cao, sau đó đến hạn sớm, giờ tạo sớm và mã tăng dần. Quy tắc gần hạn bỏ qua điểm rủi ro. Kỳ vọng ngẫu nhiên là tổng số lượt kiểm tra từng ngày nhân tỷ lệ trễ tương ứng trong ngày đó.

| Hạn mức mỗi ngày | Lượt thực tế | Trễ nếu chọn ngẫu nhiên, kỳ vọng | Trễ nếu gần hạn trước | Trễ nếu theo rủi ro |
|---:|---:|---:|---:|---:|
| 5% | 20 | 6,17 | 10 | 9 |
| 10% | 64 | 20,52 | 37 | 35 |
| 20% | 150 | 49,08 | 82 | 77 |

Mức 10% tạo ra 64 lượt cho 860 đơn (7,44%) do làm tròn xuống. Có 10 trong 51 ngày phát sinh đơn mà chưa đủ 10 đơn để mở một lượt. Hai chính sách gần hạn và mô hình có 22 mã chung trong hai danh sách 64 đơn. Mô hình phát hiện nhiều đơn trễ hơn vào 8 ngày, ít hơn vào 11 ngày và bằng nhau vào 32 ngày kể cả các ngày không có lượt. Dữ liệu chưa đủ để kết luận một cách chọn luôn ưu việt.

| Chính sách hằng ngày ở mức 10% | Số đơn trễ phát hiện | Precision, chia cho 64 | Recall, chia cho 283 |
|---|---:|---:|---:|
| Ngẫu nhiên, kỳ vọng | 20,52 | 32,07% | 7,25% |
| Gần hạn | 37 | 57,81% | 13,07% |
| Rừng có giờ dự phòng | 35 | 54,69% | 12,37% |

## 4. Nếu trưởng ca phải quyết định ngay trong ngày

Trong 860 đơn kiểm thử, 771 đơn (89,65%) đã giao trong ngày tạo. Xếp hạng toàn bộ đơn cuối ngày hữu ích cho đối chiếu lịch sử nhưng quá muộn để can thiệp ở đa số trường hợp. Nhóm mô phỏng thêm một phương án trong ca.

- Đếm lại từ đầu mỗi ngày. Khi có đơn thứ 10, 20 hoặc 30, mở thêm đúng một lượt.
- Tại thời điểm đó chỉ xét đơn đã tạo trong ngày, chưa đến hạn, chưa ghi nhận giao thành công và chưa được chính sách tương ứng chọn. Mô phỏng giả định sự kiện giao được cập nhật tức thời. Giờ giao thực tế chỉ dùng để xác định đơn còn mở ở mốc này và đối chiếu nhãn sau đó.
- Giữ nguyên điểm tính lúc tạo. Mỗi phương án chọn trên tập đủ điều kiện riêng. Đối với ngẫu nhiên, cộng kỳ vọng theo mọi nhánh chọn đều có thể xảy ra, loại mã đã kiểm tra ở từng nhánh. Không lấy ngẫu nhiên một lần.
- Dùng cùng mẫu số 283 đơn trễ để tính độ bao phủ của cả quy trình, kể cả đơn đã đóng trước lượt kiểm tra đầu tiên.

| Phương án trong ca | Lượt | Trễ tìm được | Precision | Recall |
|---|---:|---:|---:|---:|
| Ngẫu nhiên, kỳ vọng | 64 | 21,93 | 34,26% | 7,75% |
| Gần hạn | 64 | 36 | 56,25% | 12,72% |
| Rừng có giờ dự phòng | 64 | 33 | 51,56% | 11,66% |

Ví dụ lúc 11 giờ 44 ngày 01/07/2024, đơn thứ 10 làm phát sinh lượt đầu. Quy tắc gần hạn chọn VN1545 dự kiến 13 giờ 28, thực nhận lúc 12 giờ 29. Rừng chọn VN1553 dự kiến 14 giờ 39, thực nhận lúc 15 giờ 37. Mô hình phát hiện đúng đơn trễ ở lượt này. Kết quả toàn kỳ cho thấy cần đánh giá tất cả các lượt trước khi chọn quy tắc vận hành.

## 5. Đề xuất áp dụng tại Việt Nam

1. **Chốt mốc giao dự kiến ban đầu.** Khi tiếp nhận đơn, lưu thời điểm tạo, mốc hẹn đã báo khách, dịch vụ, mã vùng gửi và nhận, quãng đường ước tính cùng phiên bản bảng giờ cắt đơn. Lưu riêng mọi lần hẹn lại để tránh ghi đè hạn ban đầu. Với giao liên tỉnh theo ngày, đánh giá theo ngày địa phương. Với dịch vụ giao theo giờ, đánh giá bằng thời điểm đầy đủ.
2. **Kiểm tra luồng sự kiện.** Tài liệu [GHN về tạo đơn](https://developer.ghn.vn/vi/docs/order/create) mô tả trường `data.expected_delivery_time`. [Tài liệu webhook GHN](https://developer.ghn.vn/vi/docs/webhook/callback-order-status) mô tả `Status` và `Time` là trạng thái mới và thời điểm cập nhật cuối. Có thể lưu các sự kiện và khử bản ghi lặp, sau đó đối chiếu thời điểm cập nhật trạng thái giao thành công với biên nhận thực tế trước khi tạo nhãn. Đây là ví dụ tích hợp kỹ thuật. Nghiên cứu không sử dụng dữ liệu đơn hàng của GHN.
3. **Kiểm chứng trên đơn phát sinh mới.** Chạy đồng thời hai quy tắc trên cùng các ca, ghi nhận bao nhiêu đơn còn đủ thời gian xử lý và theo dõi riêng nhóm dịch vụ 3h, 5h và các vùng có ít lịch sử. Tỷ lệ trễ tăng từ 12,89% khi chọn mô hình lên 32,91% ở tập kiểm thử. Cần kiểm tra thay đổi cơ cấu đơn, lịch cao điểm và chất lượng mốc hẹn trước khi giải thích nguyên nhân.
4. **Đánh giá can thiệp riêng.** Để đo tác động thực, có thể phân ngẫu nhiên các ca tương đương cho hai quy trình với cùng số nhân viên và số lượt kiểm tra. Ghi nhận thời gian xử lý, tỷ lệ trễ, tổng phút trễ, đơn hủy và giao không thành công. Số cảnh báo trúng trong thí nghiệm hiện tại chưa cho biết số đơn có thể giao đúng giờ nhờ can thiệp.

## 6. Chạy lại và kiểm tra

Dùng môi trường Python ở thư mục gốc ShipSense với các gói trong `requirements.txt`. Hai lệnh sau không cần tải dữ liệu từ mạng.

```sh
python vietnam/experiment.py
python -m pytest -q tests/test_vietnam.py
```

| Tệp | Nội dung |
|---|---|
| [orders_vn.csv](orders_vn.csv) | 2.403 bản ghi rút gọn kèm các hàng thiếu mốc để kiểm tra bước làm sạch |
| [prepare.py](prepare.py) | Mã chuyển tệp nguồn sang bản tối thiểu |
| [experiment.py](experiment.py) | Làm sạch, tính lịch sử, huấn luyện và chạy hai kiểu kiểm tra |
| [splits.csv](splits.csv) và [models.csv](models.csv) | Mẫu từng kỳ và đánh giá bốn cấu hình |
| [metrics.csv](metrics.csv) | So sánh chính sách. Các tỷ lệ lưu theo thang từ 0 đến 1 |
| [daily_10.csv](daily_10.csv) | Đối chiếu 51 ngày ở mức 10% |
| [ranking.csv](ranking.csv) | 860 đơn kiểm thử với điểm, thứ tự và kết quả thực tế để đối chiếu |
| [rolling.csv](rolling.csv) | Từng mốc mở lượt, số đơn còn mở trước khi trừ đơn đã chọn, mã hai phương án và kết quả |
| `selected.joblib` (tạo khi chạy thí nghiệm) | Bộ biến đổi và mô hình rừng đã chọn. Chỉ nạp tệp từ nguồn tin cậy |
| [LICENSE-XE-DU.txt](LICENSE-XE-DU.txt) và [NOTICE.txt](NOTICE.txt) | Giấy phép và mô tả thay đổi đối với dữ liệu Xe dù |

Khi muốn đối chiếu từ dữ liệu gốc, tải riêng bản v6 ở liên kết đầu mục 1 và chạy lệnh dưới đây từ thư mục dự án. Thao tác này ghi lại bản trích rút. Không cần đưa tệp gốc chứa địa chỉ và tọa độ vào gói chia sẻ.

```sh
python vietnam/prepare.py "uds-orders-aug2024.csv"
```

Mỗi mã `VNxxxx` được cấp theo thứ tự tạo trong bản trích rút. Không lưu mã gốc, địa chỉ, tọa độ, mô tả kiện hàng, ảnh hoặc danh tính người giao. Các mốc thời gian vẫn có độ chính xác cao để đánh giá đúng thứ tự sự kiện. Cần hạn chế ghép nối lại với nguồn nhận diện khác. SHA-256 của CSV gốc nằm trong [prepare.py](prepare.py).
