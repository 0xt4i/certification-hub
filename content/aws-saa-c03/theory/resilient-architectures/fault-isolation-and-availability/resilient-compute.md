---
title: EC2, Load Balancing và Auto Scaling đa AZ
durationMinutes: 35
objective: Thiết kế tầng compute tự phục hồi qua nhiều Availability Zone.
relatedLabIds:
  - multi-az-web
order: 20
---

## Kết hợp phân tải và thay thế

Load balancer chuyển yêu cầu đến target khỏe. Auto Scaling group duy trì số instance mong muốn và có thể thay thế instance lỗi theo health checks được bật. Chia capacity qua nhiều AZ và lưu trạng thái cần chia sẻ ngoài từng instance.

## Tình huống thiết kế

Ứng dụng đăng ký lớp học chạy trên EC2 sau ALB. Phân bố tối thiểu hai instance qua các AZ, dùng kiểm tra sức khỏe vào đúng endpoint và giữ đủ capacity để một AZ còn lại phục vụ khi có lỗi.

## Tự kiểm tra

Thêm ALB trước một instance có tạo compute multi-AZ không? Tầng xử lý cần thêm target ở các AZ độc lập.

## Đọc thêm

- [vntechies · 01-compute-services.md](https://github.com/vntechies/aws-saa-c03/blob/7a34fba607ced8b279535da2e2982e8bcb80766c/01-compute-services.md)
- [vntechies · C-kien-truc-web-app.md](https://github.com/vntechies/aws-saa-c03/blob/7a34fba607ced8b279535da2e2982e8bcb80766c/C-kien-truc-web-app.md)
- [Tài liệu AWS](https://docs.aws.amazon.com/autoscaling/ec2/userguide/what-is-amazon-ec2-auto-scaling.html)
