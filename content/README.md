# Tài liệu Certification Hub

Mở thư mục này bằng **Open folder as vault** trong Obsidian. Vào **Settings → Files and links**, tắt **Use Wikilinks** và chọn **Relative path to file** ở **New link format** để liên kết dùng được cả trong Obsidian lẫn trên web. [Hướng dẫn của Obsidian](https://obsidian.md/help/links)

```text
content/
├── _templates/
├── aws-saa-c03/
├── anthropic-ccdv-f/
└── anthropic-ccar-f/
    ├── theory/
    │   └── <module-id>/
    │       ├── _module.md
    │       └── <lesson-id>.md
    ├── labs/
    │   └── <lab-id>.md
    └── assets/
```

Cả ba chứng chỉ dùng cùng cấu trúc. Dùng mẫu [module](_templates/module.md), [lý thuyết](_templates/lesson.md) và [lab](_templates/lab.md) khi tạo tài liệu.

1. **Lý thuyết.** Tạo thư mục trong `theory/`. Chép mẫu module vào đó với tên `_module.md`, rồi thêm mỗi bài học vào một file `.md` cùng thư mục. `order` đặt thứ tự hiển thị, giá trị mặc định là `100`. `durationMinutes` là số phút học.
2. **Lab.** Tạo một file `.md` trong `labs/`. Ghi tình huống, các bước, lệnh và cách kiểm tra vào phần Markdown. Các lab dùng `scenario` và `steps` trong Properties cũng có thể sửa ngay trong Obsidian.
3. **Liên kết.** Trong Properties của bài lý thuyết, thêm tên file lab bỏ `.md` vào danh sách `relatedLabIds`. Web sẽ hiện liên kết ở cả bài lý thuyết và lab. Lab có thể trỏ tới câu luyện tập bằng danh sách `relatedQuestionIds` lấy từ ngân hàng của cùng chứng chỉ.
4. **Đính kèm.** Đặt PNG, JPEG, WebP, GIF hoặc PDF trong `assets/` của chứng chỉ. Dùng liên kết Markdown tương đối, ví dụ `![Sơ đồ](../../assets/architecture.png)` trong một bài lý thuyết. Từ bài lý thuyết sang lab, dùng `[Mở lab](../../labs/ten-lab.md)`.

Tên file và thư mục module là ID của nội dung. Dùng chữ thường, chữ số và dấu gạch ngang. Giữ ID khi sửa tiêu đề để các liên kết, ghi chú và tiến độ tiếp tục khớp.

## Xem trước và xuất bản

Chạy `npm run dev` từ thư mục gốc repo. Nếu dev server đang chạy khi bạn lưu thay đổi, chạy `npm run content:sync` ở terminal khác rồi tải lại trang. Lệnh đồng bộ báo tên file khi gặp lỗi Properties, ID trùng hoặc liên kết theo ID sai.

Commit các file trong `content/` rồi push lên `main`. Workflow GitHub Pages của repo tạo lại nội dung khi kiểm thử và build, sau đó xuất bản. Các file trong `public/learning/` và `generated-content.json` do lệnh đồng bộ tạo. Lưu tài liệu riêng tư ở vault riêng.

Chỉnh sửa trong giao diện web được lưu riêng trong trình duyệt. Dùng nút **Khôi phục bài gốc** hoặc **Khôi phục lab gốc** để xem bản mới từ repo khi đang có chỉnh sửa cá nhân.
