# Dehan Portfolio

Portfolio tiếng Việt và tiếng Anh của Nguyễn Chí Cường, tập trung vào phân tích nghiệp vụ và Smart Logistics.

## Chỉnh sửa

Mở `index.html` bằng trình duyệt để xem trước. Website sử dụng HTML, CSS và JavaScript. Mô hình xe dùng Three.js r169 lưu cục bộ, không tải mã từ dịch vụ bên ngoài.

| Tệp | Nội dung |
| --- | --- |
| `index.html` | Giới thiệu, tiêu đề, điều hướng và lời mời liên hệ. Thuộc tính `data-en` chứa tiếng Anh. |
| `content.js` | Email, tài khoản GitHub, kỹ năng và từng dự án. Dùng dấu `\|` để ngăn cách hai ngôn ngữ. |
| `style.css` | Màu, bố cục, giao diện di động và bản in. |
| `app.js` | Bộ lọc, chuyển ngôn ngữ, cửa sổ chi tiết và in hồ sơ. |
| `scene.js` | Hình học xe và mặt đường, ánh sáng, máy ảnh và điều khiển xoay. |
| `assets/` | Bìa SVG, sơ đồ, ảnh dự phòng, phông chữ Inter và bản dựng Three.js kèm giấy phép. |
| `case-studies/` | PDF tiếng Việt đã ẩn danh. |

Để thêm dự án, sao chép một đối tượng trong danh sách `projects` của `content.js`. Đặt `category` thành `logistics` hoặc `systems`. Lưu hình vào `assets/` ở định dạng SVG, đặt `cover` bằng tên ảnh bỏ đuôi. Để `diagrams` là `[]` nếu không có sơ đồ. Dự án có `pdf` dùng bìa ngang 960 × 510 và đường dẫn riêng theo `slug`. Dự án còn lại dùng biểu tượng vuông.

## Hiển thị 3D

Kéo xe theo chiều ngang, dùng phím mũi tên hoặc hai nút xoay để đổi góc nhìn. Nhấn Home hoặc nút giữa để trở về góc ban đầu. Nếu trình duyệt không hỗ trợ WebGL 2, trang giữ ảnh `assets/freight.webp` dựng từ mô hình. Khi thay đổi mô hình, cập nhật ảnh này và kiểm tra lại trên điện thoại.

Các tệp `*-studio.svg` có thể hiển thị độc lập. Trên máy tính, hai đoạn định danh `#base-layer` và `#object-layer` tách nền và vật thể trên bìa. Thiết bị cảm ứng và chế độ giảm chuyển động dùng hình hoàn chỉnh. Mã nguồn Three.js tuân theo giấy phép trong `assets/Three-LICENSE.txt`.

## GitHub Pages

Trong Settings → Pages, chọn Deploy from a branch, nhánh main và thư mục / (root). Thay đổi đã commit lên main sẽ được xuất bản lại. Khi đổi tên tài khoản hoặc kho, cập nhật đường dẫn ảnh chia sẻ trong thẻ og:image của index.html.
