---
title: SNS, EventBridge và điều phối sự kiện
durationMinutes: 30
objective: Chọn mô hình fan-out hoặc event routing cho các thành phần độc lập.
relatedLabIds:
  - decoupled-orders
order: 60
---

## Chọn fan-out hoặc định tuyến theo nội dung

SNS phù hợp khi một thông báo cần gửi đến nhiều subscriber. Mỗi subscriber có thể dùng SQS riêng để xử lý theo tốc độ của mình. EventBridge dùng rule trên event bus để định tuyến sự kiện theo mẫu dữ liệu và kết nối các nguồn, đích phù hợp.

## Tình huống thiết kế

Sự kiện đơn hàng mới đi đến hệ thống hóa đơn, kho và thông báo. Nếu mọi nhóm nhận cùng luồng, xét SNS và các queue riêng. Nếu sự kiện được phân loại theo nghiệp vụ và có nhiều nguồn, xét rule EventBridge. Cấu hình retry và DLQ theo loại đích hỗ trợ.

## Tự kiểm tra

Đội kho muốn tạm dừng xử lý mà không làm mất thông báo còn chờ. Một queue riêng giúp giữ backlog độc lập.

## Đọc thêm

- [vntechies · 07-application-integration.md](https://github.com/vntechies/aws-saa-c03/blob/7a34fba607ced8b279535da2e2982e8bcb80766c/07-application-integration.md)
- [vntechies · P-architecture-diagrams.md](https://github.com/vntechies/aws-saa-c03/blob/7a34fba607ced8b279535da2e2982e8bcb80766c/P-architecture-diagrams.md)
- [Tài liệu AWS](https://docs.aws.amazon.com/eventbridge/latest/userguide/eb-what-is.html)
