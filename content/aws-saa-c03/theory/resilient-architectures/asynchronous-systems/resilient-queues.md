---
title: SQS, retries, visibility timeout và DLQ
durationMinutes: 35
objective: Xây dựng xử lý bất đồng bộ chịu lỗi và khả năng phát hiện message lỗi.
relatedLabIds:
  - decoupled-orders
order: 50
---

## Cho tác vụ quyền thử lại

Visibility timeout tạm ẩn message sau khi consumer nhận. Chỉ xóa message khi tác vụ thành công. Xử lý idempotent để lần chạy lại không tạo tác dụng phụ lặp. Cấu hình redrive policy để đưa message lỗi lặp nhiều lần sang DLQ và theo dõi cả tuổi message lẫn số lượng tồn.

## Tình huống thiết kế

Worker tạo hóa đơn tốn thời gian khác nhau. Chọn visibility timeout dựa trên thời gian xử lý và gia hạn khi cần. Ghi nhận khóa nghiệp vụ để tránh phát hành hóa đơn lặp, rồi chuyển message hỏng sang DLQ để điều tra.

## Tự kiểm tra

Nếu timeout ngắn hơn thời gian xử lý, consumer khác có thể nhận cùng message trước khi lần đầu hoàn tất.

Thử tình huống này trong [lab hàng đợi đơn hàng](../../../modules/02-resilient/labs/decoupled-orders/README.md).

## Đọc thêm

- [vntechies · 07-application-integration.md](https://github.com/vntechies/aws-saa-c03/blob/7a34fba607ced8b279535da2e2982e8bcb80766c/07-application-integration.md)
- [vntechies · K-kich-ban-thi.md](https://github.com/vntechies/aws-saa-c03/blob/7a34fba607ced8b279535da2e2982e8bcb80766c/K-kich-ban-thi.md)
- [Tài liệu AWS](https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/sqs-visibility-timeout.html)
