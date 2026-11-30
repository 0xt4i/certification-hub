---
title: Mã hóa dữ liệu với KMS
durationMinutes: 35
objective: Chọn kiểm soát mã hóa phù hợp cho dữ liệu lưu trữ và truyền tải.
relatedLabIds:
  - private-content
order: 70
---

## Mã hóa theo hai đường riêng

Dùng TLS bảo vệ dữ liệu khi truyền và các tùy chọn mã hóa của dịch vụ khi lưu. Với envelope encryption, dữ liệu được mã hóa bằng data key, còn KMS key bảo vệ data key. Đối với customer managed key, thiết kế quyền sử dụng khóa qua key policy và cơ chế ủy quyền phù hợp.

## Tình huống thiết kế

Một bucket nhận báo cáo cần cho phép kiểm toán quyền giải mã. Chọn SSE-KMS với khóa do tổ chức quản lý. Xác định ai có thể ghi, đọc và quản trị khóa. Kiểm tra log truy cập và không vô hiệu hóa khóa khi dữ liệu vẫn cần đọc.

## Tự kiểm tra

Quyền `s3:GetObject` có đủ cho object SSE-KMS không? Principal còn cần quyền giải mã phù hợp trên KMS key.

## Đọc thêm

- [vntechies · 05-security-services.md](https://github.com/vntechies/aws-saa-c03/blob/7a34fba607ced8b279535da2e2982e8bcb80766c/05-security-services.md)
- [vntechies · B-bao-mat-compliance.md](https://github.com/vntechies/aws-saa-c03/blob/7a34fba607ced8b279535da2e2982e8bcb80766c/B-bao-mat-compliance.md)
- [Tài liệu AWS](https://docs.aws.amazon.com/kms/latest/developerguide/concepts.html)
