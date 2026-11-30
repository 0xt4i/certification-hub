---
title: Scaling signals và capacity planning
durationMinutes: 25
objective: Chọn metric và scaling policy phù hợp với bottleneck.
relatedLabIds:
  - decoupled-orders
order: 70
---

## Chọn tín hiệu phản ánh điểm nghẽn

Chọn metric thay đổi hợp lý khi tăng capacity, ví dụ request trên mỗi target hoặc số message chờ trên mỗi worker. Xem CPU, memory, hiệu năng I/O và độ trễ trước khi chọn tín hiệu. Cài giới hạn và thời gian khởi động phù hợp rồi đo dưới tải.

## Tình huống thiết kế

Worker xử lý ảnh liên tục đầy queue dù CPU thấp. Đo vòng đời mỗi job và kiểm tra các cuộc gọi hạ nguồn. Nếu consumer thêm được công suất hữu ích, dùng backlog trên mỗi worker để điều khiển scaling.

## Tự kiểm tra

Thêm worker làm database quá tải. Cần giới hạn concurrency hoặc tăng capacity database trước khi tăng worker tiếp.

## Đọc thêm

- [vntechies · 01-compute-services.md](https://github.com/vntechies/aws-saa-c03/blob/7a34fba607ced8b279535da2e2982e8bcb80766c/01-compute-services.md)
- [vntechies · C-kien-truc-web-app.md](https://github.com/vntechies/aws-saa-c03/blob/7a34fba607ced8b279535da2e2982e8bcb80766c/C-kien-truc-web-app.md)
- [vntechies · R-performance-benchmarks.md](https://github.com/vntechies/aws-saa-c03/blob/7a34fba607ced8b279535da2e2982e8bcb80766c/R-performance-benchmarks.md)
- [Tài liệu AWS](https://docs.aws.amazon.com/autoscaling/ec2/userguide/as-scaling-target-tracking.html)
