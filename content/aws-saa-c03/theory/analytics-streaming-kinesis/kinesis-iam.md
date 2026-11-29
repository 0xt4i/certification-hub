---
title: Producer/consumer IAM và least privilege
durationMinutes: 30
objective: Tách quyền ghi và đọc theo danh tính, action và tài nguyên cần thiết.
relatedLabIds:
  - kinesis-streaming
order: 30
---

## Cấp riêng quyền ghi và quyền đọc

Producer cần các thao tác ghi mà ứng dụng dùng. Consumer cần đọc và truy xuất metadata để theo dõi stream, shard hoặc consumer đăng ký tùy SDK và chế độ tiêu thụ. Cấp quyền trên tài nguyên hỗ trợ tương ứng. Với mã hóa bằng customer managed key, kiểm tra quyền KMS theo vai trò.

## Tình huống thiết kế

Thiết bị gửi telemetry qua một producer gateway. Dùng role ghi riêng cho gateway, role đọc riêng cho bộ phân tích. Kiểm tra thư viện consumer có quản lý checkpoint hay lease ở dịch vụ khác không, rồi cấp thêm đúng quyền phụ thuộc.

## Tự kiểm tra

Consumer nhận lỗi sau khi bật KMS. Kiểm tra quyền giải mã và key policy bên cạnh quyền đọc stream.

## Đọc thêm

- [vntechies · 09-analytics-bigdata.md](https://github.com/vntechies/aws-saa-c03/blob/7a34fba607ced8b279535da2e2982e8bcb80766c/09-analytics-bigdata.md)
- [vntechies · 05-security-services.md](https://github.com/vntechies/aws-saa-c03/blob/7a34fba607ced8b279535da2e2982e8bcb80766c/05-security-services.md)
- [Tài liệu AWS](https://docs.aws.amazon.com/streams/latest/dev/controlling-access.html)
