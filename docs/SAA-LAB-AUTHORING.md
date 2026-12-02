# Soạn lab SAA-C03 bằng Obsidian

Mở thư mục `content/` của repo bằng **Open folder as vault**. Nội dung SAA xuất bản nằm trong `aws-saa-c03/`. Mọi lab, bài tích hợp và capstone đều lấy nội dung từ `README.md`. Dữ liệu học viên được lưu trên trình duyệt và có thể xuất qua **Cài đặt**.

![Cây thư mục Obsidian cho SAA-C03, vị trí README và ảnh của mỗi lab, bốn moduleId và các bước xuất bản](assets/obsidian-lab-structure.png)

## Tạo hoặc sửa lab

1. Trong `aws-saa-c03/modules/<thu-muc-module>/labs/`, tạo một thư mục cho lab.
2. Sao chép [template lab](../content/_templates/saa-lab.md) thành `README.md` trong thư mục mới. Các trường YAML ở đầu tệp hiện trong Obsidian Properties.
3. Đặt `id` bằng slug riêng. Giữ nguyên ID khi đổi tiêu đề hoặc đổi tên thư mục để bookmark, URL và dữ liệu học viên vẫn trỏ đến cùng lab.
4. Điền `moduleId` giống `id` trong README của module. Dùng `prerequisites` để tham chiếu ID của các lab đã xuất bản. `order` quyết định vị trí trong module.
5. Giữ `draft: true` khi đang soạn. Đặt `draft: false` khi muốn xuất bản. Draft vẫn cần frontmatter hợp lệ.
6. Có thể thêm `README.en.md` cùng thư mục với `title`, `description` và nội dung tiếng Anh. Metadata kỹ thuật được đọc từ README chính. Website dùng bản Việt khi thiếu bản Anh.

| Phạm vi | Nơi sửa | Mẫu |
| --- | --- | --- |
| Tổng quan module | `modules/<module>/README.md` | [Module](../content/_templates/saa-module.md) |
| Lab thực hành | `modules/<module>/labs/<lab>/README.md` | [Lab](../content/_templates/saa-lab.md) |
| Tích hợp module | `modules/<module>/integration/README.md` | [Tích hợp](../content/_templates/saa-integration.md) |
| Dự án tổng hợp | `capstone/README.md` | [Capstone](../content/_templates/saa-capstone.md) |
| Quyết định kiến trúc | Ghi trong phần xác nhận hoặc lưu tệp nội bộ của bạn | [ADR](../content/_templates/saa-adr.md) |

`type` nhận `hands-on`, `integration` hoặc `capstone`. `difficulty` nhận `beginner`, `intermediate` hoặc `advanced`. `mode` gợi ý môi trường `sandbox`, `simulation` hoặc `either`. Trường `estimatedMinutes` là số nguyên. `awsServices` và `prerequisites` là danh sách YAML. Có thể thêm `sourceUrl`, `region`, `costNote` và `relatedQuestionIds`.

## Nội dung trong README

- Dùng `##` cho mục lớn và `###` cho mục con. Website tạo mục lục theo thứ tự trong file. Anchor bỏ dấu và dùng dấu gạch ngang, ví dụ `## Dọn dẹp` tạo `#don-dep`.
- Dùng Markdown links như `[Lab STS](../iam-sts-session/README.md#xac-nhan)`. Liên kết có dấu cách dùng `%20` hoặc bọc đường dẫn trong dấu `<>` theo Markdown.
- Đặt ảnh PNG, JPEG, WebP hoặc GIF vào `assets/` ngay cạnh README. Chèn bằng `![Sơ đồ phân đoạn](assets/network.png "Hai subnet dưới cùng VPC.")`. Có thể liên kết đến PDF trong `assets/`.
- Dùng code fence có ngôn ngữ `bash`, `json`, `yaml`, `hcl`, `python` hoặc `typescript`. Website tô màu cú pháp và thêm nút sao chép. Dùng fenced block `mermaid` cho flowchart.
- Dùng GFM cho bảng và checklist `- [ ]`. Dùng `> [!NOTE]`, `> [!TIP]` hoặc `> [!WARNING]` cho callout.
- Trong Obsidian, dùng liên kết Markdown và đường dẫn tương đối. Thay `[[Tên note]]` bằng Markdown link hoặc `![[ảnh.png]]` bằng cú pháp ảnh tiêu chuẩn. Build kiểm tra raw HTML, liên kết nội bộ, ảnh, ID, prerequisite, vòng phụ thuộc và prerequisite bắt buộc của capstone.

### Ví dụ sơ đồ

```mermaid
flowchart LR
  API["Booking API"] --> Queue["SQS"]
  Queue --> Worker["Worker"]
  Worker --> S3["S3 landing"]
```

## Kiểm tra và xuất bản

```bash
npm ci
npm run content:sync
npm run dev
```

Mở **Thực hành AWS**, chọn module và mở lab. Sau khi thêm hoặc đổi tệp trong vault, chạy lại `npm run content:sync` rồi tải lại trang. Lệnh in tên tệp và vị trí lỗi liên kết. `npm run build` tạo bản static export trong `out/`. Để mô phỏng GitHub Pages, build với `NEXT_PUBLIC_BASE_PATH=/certification-hub` và phục vụ thư mục xuất tại subpath đó.

Commit các tệp README và assets. Push lên nhánh `main` theo quy trình repo để kích hoạt **Deploy Certification Hub to GitHub Pages**. Theo dõi cả job build và deploy trong tab **Actions**, sau đó mở URL Pages được job trả về. Kiểm tra trực tiếp đường dẫn `/certifications/aws-saa-c03/labs/<id>/` dưới subpath của repo và tải lại trang. Local commit chỉ lưu thay đổi vào Git.

Tài liệu và ảnh đã xuất bản được phục vụ công khai. Đưa credentials, ghi chú riêng và các ảnh chưa lược thông tin nhạy cảm vào nơi lưu trữ riêng. Dùng **Nhật ký thực hành** để lưu bằng chứng cá nhân, ảnh và kết quả mô phỏng trên trình duyệt.
