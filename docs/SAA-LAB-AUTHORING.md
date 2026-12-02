# Soạn lab SAA-C03 bằng Obsidian

Mở [hướng dẫn soạn bài](../content/README.md) để thiết lập vault, tạo lab từ bộ mẫu chung và xem trước trên Certification Hub. Với SAA-C03, tài liệu thực hành nằm trong `content/aws-saa-c03/`.

## Chọn module và bài học nguồn

Lấy `moduleId` từ trường `id` trong README của module. Dùng `sourceUrl` cho liên kết bài học bên ngoài phù hợp với kỹ năng của lab.

| Thư mục | Module ID |
| --- | --- |
| [01-secure](../content/aws-saa-c03/modules/01-secure/README.md) | `secure-architectures` |
| [02-resilient](../content/aws-saa-c03/modules/02-resilient/README.md) | `resilient-architectures` |
| [03-performance](../content/aws-saa-c03/modules/03-performance/README.md) | `high-performing-architectures` |
| [04-cost](../content/aws-saa-c03/modules/04-cost/README.md) | `cost-optimized-architectures` |

## Ghi rõ cách thực hành trên AWS

- Dùng `services` để liệt kê dịch vụ và công cụ. Các bài cũ dùng `awsServices` vẫn được đọc.
- Điền `region` và `costNote` khi Region hoặc chi phí ảnh hưởng đến cách làm. Nêu tên tài nguyên tạo mới và cách đối chiếu output mong đợi.
- Có thể dùng `relatedQuestionIds` để nối với câu hỏi hiện có trong ngân hàng SAA-C03. Giá trị là ID của câu hỏi trong ngân hàng.
- Sau khi xác nhận kết quả, ghi thứ tự dọn tài nguyên. Có thể lưu [mẫu quyết định kiến trúc](../content/_templates/journal/architecture-decision.md) vào nhật ký để giải thích lựa chọn của bạn.

## Bài mẫu đang dùng

- [Lab VPC](../content/aws-saa-c03/modules/01-secure/labs/secure-vpc/README.md)
- [Lab tích hợp module bảo mật](../content/aws-saa-c03/modules/01-secure/integration/README.md)
- [Capstone có ảnh kiến trúc](../content/aws-saa-c03/capstone/README.md)
