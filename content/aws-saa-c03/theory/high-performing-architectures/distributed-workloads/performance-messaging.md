---
title: Tách rời workload bằng queues và events
durationMinutes: 30
objective: Giảm coupling và hấp thụ burst bằng xử lý bất đồng bộ.
relatedLabIds:
  - decoupled-orders
order: 50
---

## Tách lúc nhận khỏi lúc xử lý

Queue hấp thụ đợt tăng tải và cho consumer xử lý theo công suất. Đo backlog và tuổi message để biết hệ thống có theo kịp yêu cầu. API có thể trả mã chấp nhận cùng ID tác vụ để client kiểm tra kết quả sau.

## Tình huống thiết kế

API nhận yêu cầu dựng video. Gửi yêu cầu vào SQS rồi cho worker xử lý và cập nhật trạng thái. Chọn consumer concurrency phù hợp với giới hạn hệ thống hạ nguồn. Khi cần fan-out, thêm lớp phát sự kiện và giữ queue riêng nếu từng bên cần backlog độc lập.

## Tự kiểm tra

Queue giúp nhận burst, nhưng queue tồn ngày càng lâu. Tăng worker theo giới hạn downstream hoặc giảm tải đầu vào để trạng thái ổn định.

## Đọc thêm

- [vntechies · 07-application-integration.md](https://github.com/vntechies/aws-saa-c03/blob/7a34fba607ced8b279535da2e2982e8bcb80766c/07-application-integration.md)
- [vntechies · 11-api-integration.md](https://github.com/vntechies/aws-saa-c03/blob/7a34fba607ced8b279535da2e2982e8bcb80766c/11-api-integration.md)
- [vntechies · P-architecture-diagrams.md](https://github.com/vntechies/aws-saa-c03/blob/7a34fba607ced8b279535da2e2982e8bcb80766c/P-architecture-diagrams.md)
- [Tài liệu AWS](https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/welcome.html)
