# Thiết kế ShipSense

[Mở 12 wireframe có thể bấm](index.html) · [Dùng thử ứng dụng](../prototype/index.html) · [Xem luồng thao tác](user-flow.svg) · [Đối chiếu yêu cầu](../business/traceability.csv)

## Chọn bản phù hợp

| Mục đích | Tệp | Phạm vi |
|---|---|---|
| Duyệt thiết kế | [index.html](index.html) và thư mục [wireframes](wireframes/) | 12 khung SVG, vùng bấm, gợi ý thao tác và mã yêu cầu. Chọn ô “Gợi ý vùng bấm” để bật hoặc tắt viền. |
| Chỉnh sửa trong Figma Design | [ShipSense-Figma.zip](ShipSense-Figma.zip) hoặc [figma/manifest.json](figma/manifest.json) | Khung hình 1.440 × 940, văn bản Inter, hình khối và liên kết tương tác. Các trạng thái được dựng sẵn cho một ví dụ. |
| Thử chức năng và nhập nội dung | [prototype/index.html](../prototype/index.html) | Điều hướng bằng chuột hoặc bàn phím, chọn đơn, tìm mã, đổi tỷ lệ và ngày mẫu, xử lý bàn giao và đối chiếu kết quả. |

## Tạo bản Figma có thể chỉnh sửa

1. Mở **Figma Desktop**, tạo hoặc mở tệp **Design** có quyền chỉnh sửa. Nên dùng một trang trống. Plugin thêm khung mới vào bên phải các phần tử đang có.
2. Nếu vừa tải [gói plugin](ShipSense-Figma.zip), giải nén và giữ `code.js` cạnh `manifest.json`. Nếu đã có cả thư mục dự án, dùng trực tiếp thư mục `design/figma`.
3. Chọn **Plugins → Development → Import plugin from manifest…** rồi mở `manifest.json`. Trong **Development**, chạy **ShipSense · Mô phỏng vận hành**.
4. Chọn khung **ShipSense / 01 · Ca kiểm tra 10%** rồi bấm **Present**. Trong thẻ **Prototype**, chọn các nút hoặc ô nhập có liên kết để xem đường điều hướng.
5. Nếu phiên bản Figma yêu cầu mã plugin do tài khoản cấp, vào **Development → New plugin**, tạo plugin Design chạy ngay khi mở, giữ mã `id` do Figma cấp và chép `code.js` vào thư mục đó. Kiểm tra mục `main` của manifest trỏ đến `code.js`. Chạy lại từ **Development**. Cần quyền dùng plugin phát triển trên máy.

Mỗi lần chạy tạo thêm một bộ 12 khung trên trang hiện tại. Plugin chạy cục bộ và khai báo không truy cập mạng. Gói này giúp dựng lại các lớp trong tệp của người dùng. Có thể kéo thả riêng từng SVG để sửa hình nếu không dùng plugin. Khả năng sửa trực tiếp chữ khi nhập SVG tùy phần mềm.

## Kịch bản trình bày

Ngày 15/05/2018, 348 đơn đủ điều kiện. Ở mức 10%, đội có 34 lượt. Đơn đầu tiên, 51A204A8, có 20 ngày tới hạn và trung vị tuyến SP → MA là 20 ngày. Dự phòng bằng 0 nên nhân viên có lý do kiểm tra thêm. Đơn này thực tế giao đúng hạn.

| Thao tác | Khung hình | Tiêu chí liên quan |
|---|---|---|
| Thử ba mức 10%, 5%, 20% và xem chi tiết đơn | 01–03 | SS-101, SS-102, AC-01, AC-02 |
| Xác nhận không cần hỗ trợ | 01 → 04 | SS-103, AC-03 |
| Bấm chuyển khi chưa ghi lý do, chạm ô để điền mẫu rồi gửi | 01 → 05 → 06 → 07 | SS-104, AC-04 |
| Mở bàn giao, điền kết luận và xác nhận | 07 → 08 → 09 → 10 | SS-105, AC-05 |
| Đối chiếu sau khi xử lý | 10 → 11 | SS-106, AC-06 |
| Mở bàn giao khi chưa chuyển đơn | 01 → 12 → 01 | SS-105, AC-05 |

**Phạm vi tương tác.** Wireframe và Figma sử dụng liên kết giữa các trạng thái cố định. Màn 02 và 03 minh họa công suất. Các nhánh xử lý, nhập nội dung mẫu và đối chiếu tiếp tục ở 10%. Bấm lại các thẻ điều hướng có thể đưa về trạng thái ban đầu. Tại bản HTML, có thể tự nhập lý do hoặc kết luận và lưu theo mã đơn. Hạn mức thay đổi độc lập với trạng thái. Bản HTML sử dụng bộ nhớ trình duyệt, giới hạn mỗi nội dung ở 500 ký tự sau khi cắt khoảng trắng đầu cuối. Tránh nhập thông tin cá nhân. Đây là mô phỏng cho một người dùng, chưa tích hợp xác thực hay xử lý giao dịch đồng thời nhiều máy.

## Căn cứ và giới hạn dữ liệu

- [Brazilian E-Commerce Public Dataset by Olist](https://www.kaggle.com/datasets/olistbr/brazilian-ecommerce), Brazil, 2016–2018. Dữ liệu rút gọn và số liệu phái sinh được chia sẻ theo [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/).
- Bản trình duyệt giữ 145 dòng đầu danh sách ở công suất 20% của ba ngày, gồm 40 đơn ngày 01/04, 69 đơn ngày 15/05 và 36 đơn ngày 15/06 năm 2018. Mã hiển thị rút xuống 8 ký tự. Thời điểm đặt chỉ hiển thị đến phút. Mỗi mức công suất dùng thứ tự đã xếp từ điểm đầy đủ, trước khi làm tròn. So sánh cả quý dùng thống kê trên 19.643 đơn đủ điều kiện, không ngoại suy từ 145 dòng.
- Mô hình rừng ngẫu nhiên có đặc trưng ngày dự phòng được chấm điểm ngoại tuyến. Mục đối chiếu tách riêng kết quả thực tế trên giao diện. Vì toàn bộ dữ liệu mẫu nằm trong tệp HTML, đây là tách biệt để diễn tập, không phải một biện pháp bảo mật.
- Tỷ lệ, phân vai, lý do, kết luận và quy trình đều nhằm minh họa nghiệp vụ. Lưu kiểm tra không thay đổi kết quả giao hàng. Các ca nghiệm thu trong hồ sơ nghiệp vụ áp dụng cho ứng dụng Streamlit.

## Quyết định thiết kế

Đặt tỷ lệ cạnh ngày giúp trưởng ca thấy số lượt thay đổi theo cùng một quy tắc. Trạng thái luôn có chữ để người xem phân biệt khi in đen trắng. Trên màn hình nhỏ, danh sách đổi sang dạng hai dòng cho mỗi đơn. Chạm vào mã sẽ đưa người xem tới chi tiết. Mục Bàn giao giữ đồng thời lý do của nhân viên và kết luận của trưởng ca để ca sau có thể kiểm tra lại.
