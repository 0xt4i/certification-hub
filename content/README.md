# Soạn bài cho Certification Hub trong Obsidian

Mở thư mục `content/` bằng **Open folder as vault**. Trong **Files and links**, chọn liên kết Markdown và đường dẫn tương đối. Bật core plugin **Templates** nếu muốn chèn mẫu từ `_templates/`.

## SAA-C03

Mỗi lab nằm trong một thư mục dưới `aws-saa-c03/modules/<module>/labs/` và lấy nội dung từ `README.md`. Thêm `README.en.md` cùng thư mục để cung cấp bản tiếng Anh. Giữ `id` trong frontmatter khi đổi tiêu đề hoặc nơi đặt tệp. Đặt hình minh họa trong `assets/` ngay cạnh README.

- [Hướng dẫn soạn, kiểm tra và xuất bản](../docs/SAA-LAB-AUTHORING.md)
- [Ví dụ lab VPC](aws-saa-c03/modules/01-secure/labs/secure-vpc/README.md)
- [Ví dụ lab tích hợp](aws-saa-c03/modules/01-secure/integration/README.md)
- [Dự án tổng hợp](aws-saa-c03/capstone/README.md)

`theory/` và `_archive/` giữ tài liệu cũ trong vault. Website mở lý thuyết từ nguồn bên ngoài và xuất bản lab theo module. **Nhật ký thực hành** giữ ghi chép, tiến độ và tệp học viên trong trình duyệt.

## Xem trước và xuất bản

Chạy `npm run content:sync` để kiểm tra metadata và liên kết, rồi chạy `npm run dev`. Sau khi chỉnh Markdown, chạy lại bước đồng bộ và tải lại trình duyệt. Push lên `main` kích hoạt workflow GitHub Pages. Tài liệu được cập nhật sau khi job build và deploy thành công.
