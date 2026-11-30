# Soạn bài cho Certification Hub trong Obsidian

1. Mở thư mục `content/` của repo bằng **Open folder as vault**.
2. Trong **Settings → Files and links**, tắt **Use Wikilinks** và đặt **New link format** thành **Relative path to file**. [Hướng dẫn liên kết của Obsidian](https://obsidian.md/help/links)
3. Bật core plugin **Templates**, đặt **Template folder location** thành `_templates`. Tạo note trống rồi dùng **Templates: Insert template** để chèn mẫu. [Hướng dẫn Templates của Obsidian](https://obsidian.md/help/plugins/templates)

## Xếp bài theo chứng chỉ → module → chủ đề → bài học

```text
content/
├── _templates/
├── anthropic-ccdv-f/
├── anthropic-ccar-f/
├── aws-aif-c01/
└── aws-saa-c03/
    ├── theory/
    │   └── secure-architectures/
    │       ├── _module.md
    │       ├── identity-and-access/
    │       │   ├── _topic.md
    │       │   ├── secure-iam.md
    │       │   └── secure-least-privilege.md
    │       └── network-security/
    │           ├── _topic.md
    │           └── secure-vpc.md
    ├── labs/
    └── assets/
```

| File | Properties và cách hiển thị |
| --- | --- |
| [`_module.md`](_templates/module.md) | `title`, `summary` và `order` tạo hàng module có thể mở trong lộ trình. |
| [`_topic.md`](_templates/topic.md) | `title` và `order` đặt tên và vị trí nhóm bài trong module, cả ở lộ trình lẫn thanh bên trang đọc. |
| [`<lesson-id>.md`](_templates/lesson.md) | `title` thành tiêu đề, `objective` thành ô mục tiêu, `durationMinutes` là số phút, `order` sắp xếp bài trong chủ đề và `relatedLabIds` gắn bài với lab cùng chứng chỉ. |
| [`labs/<lab-id>.md`](_templates/lab.md) | Soạn tình huống, các bước, lệnh và cách kiểm tra. Dùng `relatedQuestionIds` để liên kết các câu luyện tập cùng chứng chỉ. |

Web xếp `order` từ nhỏ đến lớn ở từng cấp. Dùng các số 10, 20, 30 để dễ chèn bài sau này. Tên thư mục và file dùng chữ thường, chữ số và dấu gạch ngang. Giữ nguyên tên file bài học khi đổi tiêu đề để tiến độ, ghi chú và liên kết trong ứng dụng vẫn khớp. Nếu di chuyển note, cập nhật các đường dẫn Markdown tương đối trỏ đến note đó.

Bài nằm trực tiếp trong thư mục module xuất hiện dưới **Bài khác** nếu module có các nhóm chủ đề. Các chứng chỉ dùng chung cấu trúc. Xem bài đã soạn sẵn trong vault. [Bài IAM của SAA-C03](aws-saa-c03/theory/secure-architectures/identity-and-access/secure-iam.md) · [Bài RAG của AIF-C01](aws-aif-c01/theory/foundation-model-applications/retrieval-and-customization/rag-and-vector-search.md)

## Soạn nội dung để web tự tạo mục lục

- Bắt đầu phần nội dung bằng `##` cho mỗi mục lớn. Dùng `###` cho ý con cần xuất hiện trong mục lục. Tiêu đề chính của bài lấy từ `title` trong Properties.
- Dùng đoạn ngắn, danh sách, bảng Markdown và khối code có tên ngôn ngữ. Để làm nổi bật một nguyên tắc, dùng `> **Điểm cần nhớ**` rồi viết lời giải thích trong cùng khối trích dẫn.
- Liên kết sang bài cùng chủ đề bằng `[Bài tiếp theo](secure-least-privilege.md)` hoặc sang chủ đề khác bằng `[Bảo mật mạng](../network-security/secure-vpc.md)`.
- Đặt PNG, JPEG, WebP, GIF hoặc PDF trong `assets/` của chứng chỉ. Từ bài nằm trong một chủ đề, chèn ảnh bằng `![Sơ đồ](../../../assets/architecture.png)` và trỏ đến một lab bằng `[Mở lab](../../../labs/private-content.md)`.
- Để web hiện nút mở lab và liên kết trở lại bài học, thêm ID tên file lab bỏ đuôi `.md` vào danh sách `relatedLabIds`. Ví dụ `relatedLabIds: [private-content]`.

## Xem trước và xuất bản

Chạy `npm run dev` từ gốc repo rồi mở **Lộ trình học** của chứng chỉ. Sau mỗi lần lưu note khi dev server đang chạy, chạy `npm run content:sync` ở terminal khác và tải lại trang. Nếu Properties sai, ID bài trùng hoặc ID lab không tồn tại, lệnh đồng bộ sẽ báo file cần sửa.

Commit các file trong `content/` rồi push lên `main` để workflow GitHub Pages đồng bộ và build. `public/learning/` và `generated-content.json` được tạo tự động. Soạn ghi chú riêng tư trong vault riêng vì các file bài học và tài liệu đính kèm đã đồng bộ sẽ được phục vụ công khai.

Chỉnh sửa từ giao diện web lưu trong trình duyệt. Dùng **Khôi phục bài gốc** hoặc **Khôi phục lab gốc** để hiển thị lại nội dung từ vault nếu bài đang có bản chỉnh sửa cá nhân.
