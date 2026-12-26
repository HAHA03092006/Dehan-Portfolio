# Nguyễn Chí Cường · IT Business Analyst

[Portfolio](https://haha03092006.github.io/Dehan-Portfolio/) · [Giới thiệu](https://haha03092006.github.io/Dehan-Portfolio/#about) · [Dự án](https://haha03092006.github.io/Dehan-Portfolio/#projects) · [English](https://haha03092006.github.io/Dehan-Portfolio/?lang=en)

Mười cảnh nối tiếp nhau trên nền cảng container. Cuộn, vuốt hoặc dùng phím mũi tên để chuyển cảnh. Chạm vào tấm ảnh ở phần Giới thiệu để xem lần lượt chân dung, ảnh tại Euréka và ảnh tại TP. Hồ Chí Minh. Mỗi thẻ năng lực mở dự án minh họa. Mục Tất cả dự án cho phép lọc theo logistics và hệ thống.

## Bốn dự án nổi bật

- [ShipSense](https://haha03092006.github.io/Dehan-Portfolio/shipsense/) mô phỏng việc chọn đơn có nguy cơ giao trễ. Xem [hồ sơ IT BA, demo, Power BI và mã nguồn](shipsense/).
- [Mekong Shrimp Foods](https://haha03092006.github.io/Dehan-Portfolio/#mekong-shrimp-foods) trình bày cách đối soát khối lượng và truy xuất lô hàng.
- [Coffee POS](https://haha03092006.github.io/Dehan-Portfolio/#coffee-pos) mô tả cách tái hiện chênh lệch tồn kho khi hai quầy bán đồng thời.
- [ETA động](https://haha03092006.github.io/Dehan-Portfolio/#eta-dong) so sánh sai số dự báo trên các chặng giao hàng mô phỏng.

Các trang chi tiết có bản tiếng Việt và tiếng Anh. Mỗi dự án trên kèm một bản PDF tiếng Việt hai trang trong `case-studies/` hoặc `shipsense/business/`. Nút Lưu PDF mở hộp thoại in hồ sơ theo ngôn ngữ hiện tại.

## Mã nguồn

Mở `index.html` bằng trình duyệt hoặc chạy máy chủ tĩnh từ thư mục gốc. Không cần cài thêm gói JavaScript.

| Tệp | Nội dung |
| --- | --- |
| `index.html` | Cấu trúc các cảnh, điều hướng, ảnh chân dung và siêu dữ liệu chia sẻ |
| `content.js` | Dữ liệu dự án và thông tin liên hệ. Dấu `\|` phân cách hai ngôn ngữ |
| `app.js` | Nội dung song ngữ, bộ lọc, ảnh, minh chứng và bản in |
| `story.css` | Bố cục, các lớp phong cảnh, chế độ di động và bản in |
| `story.js` | Chuyển cảnh theo vị trí cuộn, hiệu ứng chiều sâu và điều hướng bằng phím |
| `silver.js` | Tạo hình học chữ nổi và dựng chất liệu phản chiếu bằng WebGL 2 |
| `assets/` | Ảnh WebP, hình SVG, phông chữ và giấy phép |

Trình duyệt không có WebGL 2 hoặc bật giảm chuyển động sử dụng bản chữ dựng sẵn trong `assets/silver.webp`. Phông Anton và Inter đi kèm giấy phép trong `assets/Display-LICENSE.txt` và `assets/Inter-LICENSE.txt`.

GitHub Pages xuất bản từ thư mục gốc của nhánh `main`. Khi đổi địa chỉ trang, cập nhật cả đường dẫn ảnh `og:image` và liên kết chia sẻ trong `app.js`.
