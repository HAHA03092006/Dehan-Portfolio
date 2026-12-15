# Dehan Portfolio

Portfolio tiếng Việt và tiếng Anh của Nguyễn Chí Cường, tập trung vào phân tích nghiệp vụ và Smart Logistics.

## Chỉnh sửa

Mở `index.html` bằng trình duyệt để xem trước. Website sử dụng HTML, CSS và JavaScript thuần.

| Tệp | Nội dung |
| --- | --- |
| `index.html` | Giới thiệu, tiêu đề, điều hướng và lời mời liên hệ. Thuộc tính `data-en` chứa tiếng Anh. |
| `content.js` | Email, tài khoản GitHub, kỹ năng và từng dự án. Dùng dấu `\|` để ngăn cách hai ngôn ngữ. |
| `style.css` | Màu, bố cục, giao diện di động và bản in. |
| `app.js` | Bộ lọc, chuyển ngôn ngữ, cửa sổ chi tiết và in hồ sơ. |
| `assets/` | Hình minh họa, sơ đồ và phông chữ Inter kèm giấy phép. |

Để thêm dự án, sao chép một đối tượng trong danh sách `projects` của `content.js`. Đặt `category` thành `logistics` hoặc `systems`. Với ảnh riêng, lưu vào `assets/` ở định dạng WebP, đặt `cover` bằng tên ảnh bỏ đuôi, `coverSize` là `cover` và `position` là `center`. Để `diagrams` là `[]` nếu không có sơ đồ.

## GitHub Pages

Trong Settings → Pages, chọn Deploy from a branch, nhánh main và thư mục / (root). Thay đổi đã commit lên main sẽ được xuất bản lại. Khi đổi tên tài khoản hoặc kho, cập nhật đường dẫn ảnh chia sẻ trong thẻ og:image của index.html.
