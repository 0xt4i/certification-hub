---
title: RDS Multi-AZ, read replicas và failover
durationMinutes: 35
objective: Phân biệt high availability, failover và mở rộng đọc.
relatedLabIds:
  - multi-az-web
order: 30
---

## Phân biệt loại triển khai database

RDS Multi-AZ DB instance dùng standby cho failover. Standby của loại này không phục vụ đọc. Multi-AZ DB cluster có writer và reader ở các AZ khác nhau. Read replica của RDS hữu ích để giảm tải đọc và có thể trễ do sao chép bất đồng bộ.

## Tình huống thiết kế

Ứng dụng đặt chỗ cần tự phục hồi khi writer lỗi và tách truy vấn báo cáo. Chọn cấu hình HA trước, sau đó chọn reader hoặc replica theo engine, loại triển khai và yêu cầu độ mới. Kiểm thử kết nối lại sau failover.

## Tự kiểm tra

Báo cáo cần thấy dữ liệu vừa ghi ngay lập tức. Chọn writer hoặc cơ chế đọc nhất quán thích hợp thay vì giả định replica luôn cập nhật tức thời.

## Đọc thêm

- [vntechies · 03-database-services.md](https://github.com/vntechies/aws-saa-c03/blob/7a34fba607ced8b279535da2e2982e8bcb80766c/03-database-services.md)
- [vntechies · E-kien-truc-database.md](https://github.com/vntechies/aws-saa-c03/blob/7a34fba607ced8b279535da2e2982e8bcb80766c/E-kien-truc-database.md)
- [Tài liệu AWS](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/Concepts.MultiAZ.html)
