---
id: multi-az-web
title: Thiết kế web nhiều tầng chịu lỗi
description: Kết hợp Application Load Balancer, Auto Scaling và Amazon RDS Multi-AZ cho ứng dụng web.
moduleId: resilient-architectures
type: hands-on
mode: simulation
order: 10
estimatedMinutes: 35
difficulty: intermediate
awsServices:
  - Amazon EC2
  - Elastic Load Balancing
  - Amazon RDS
prerequisites: []
previousProgressId: resilient-compute
relatedQuestionIds: []
draft: false
legacyGroup:
  trackId: architecture-core
  trackName: Kiến trúc nền tảng
  moduleCode: 02-resilience
  moduleName: Khả năng phục hồi
  domain: Kiến trúc có khả năng phục hồi
---

## Tình huống

Một cửa hàng trực tuyến cần tiếp tục phục vụ khi một Availability Zone gặp sự cố.

## Các bước

1. Vẽ luồng request từ người dùng qua Application Load Balancer đến các EC2 instance.
2. Đặt các instance trong Auto Scaling group trải trên ít nhất hai Availability Zone.
3. Tách tầng dữ liệu vào Amazon RDS và bật cấu hình Multi-AZ.
4. Đánh dấu thành phần nào tự phục hồi và thành phần nào chuyển đổi dự phòng.

## Kiến trúc

```mermaid
flowchart LR
  Client --> ALB
  ALB --> AppA["AZ A · EC2"]
  ALB --> AppB["AZ B · EC2"]
  AppA --> Writer["RDS writer"]
  AppB --> Writer
  Writer -. failover .-> Standby["RDS standby"]
```

## Xác nhận

Diễn tập trên sơ đồ trước. Đánh dấu EC2 ở AZ A mất kết nối và ghi đường request qua AZ B. Sau đó giả lập RDS writer mất kết nối, ghi ứng dụng thử kết nối lại như thế nào, thời gian bắt đầu và điều kiện kết thúc cho từng sự cố.

## Xử lý lỗi

Kiểm tra health check của load balancer và trạng thái khả dụng của subnet AZ B. Nếu ứng dụng kết nối bằng IP của RDS thay vì endpoint thì cập nhật sơ đồ để thể hiện DNS và retry.

## Dọn dẹp

Bài thiết kế chỉ dùng sơ đồ. Nếu bạn tự triển khai trong sandbox, lưu kết quả rồi gỡ tài nguyên thuộc riêng bài theo thứ tự RDS, Auto Scaling, load balancer và mạng.
