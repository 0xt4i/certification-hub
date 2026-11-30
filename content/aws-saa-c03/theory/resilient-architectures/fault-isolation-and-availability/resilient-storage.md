---
title: Độ bền S3, versioning và replication
durationMinutes: 30
objective: Bảo vệ object khỏi lỗi thao tác và sự cố theo phạm vi.
relatedLabIds: []
order: 40
---

## Chống lỗi thao tác và lỗi phạm vi

S3 Versioning lưu các phiên bản của object và có thể hỗ trợ phục hồi sau ghi đè hoặc xóa thông thường. S3 Replication tạo bản sao theo quy tắc sang bucket đích. Để sao chép object có từ trước khi bật quy tắc, đánh giá S3 Batch Replication.

## Tình huống thiết kế

Kho tài liệu cần khôi phục bản trước sau lỗi biên tập và có bản sao ngoài Region. Bật versioning, xác định quy tắc replication và kiểm tra quyền KMS nếu áp dụng. Thử khôi phục một object bằng version ID.

## Tự kiểm tra

Bật replication hôm nay có tự đưa toàn bộ object cũ sang đích không? Cần một kế hoạch riêng cho dữ liệu đã tồn tại.

## Đọc thêm

- [vntechies · 02-storage-services.md](https://github.com/vntechies/aws-saa-c03/blob/7a34fba607ced8b279535da2e2982e8bcb80766c/02-storage-services.md)
- [vntechies · D-kien-truc-luu-tru.md](https://github.com/vntechies/aws-saa-c03/blob/7a34fba607ced8b279535da2e2982e8bcb80766c/D-kien-truc-luu-tru.md)
- [Tài liệu AWS](https://docs.aws.amazon.com/AmazonS3/latest/userguide/Versioning.html)
