---
title: Thiết kế web nhiều tầng chịu lỗi
trackId: architecture-core
trackName: Kiến trúc nền tảng
moduleCode: 02-resilience
moduleName: Khả năng phục hồi
services:
  - Amazon EC2
  - Elastic Load Balancing
  - Amazon RDS
domain: Kiến trúc có khả năng phục hồi
difficulty: Trung cấp
duration: 35 phút
objective: Kết hợp Application Load Balancer, Auto Scaling và Amazon RDS Multi-AZ cho ứng dụng web.
scenario: Một cửa hàng trực tuyến cần tiếp tục phục vụ khi một Availability Zone gặp sự cố.
steps:
  - Vẽ luồng request từ người dùng qua Application Load Balancer đến các EC2 instance.
  - Đặt các instance trong Auto Scaling group trải trên ít nhất hai Availability Zone.
  - Tách tầng dữ liệu vào Amazon RDS và bật cấu hình Multi-AZ.
  - Đánh dấu thành phần nào tự phục hồi và thành phần nào chuyển đổi dự phòng.
relatedQuestionIds: []
order: 10
---
