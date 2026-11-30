---
title: VPC, public/private subnet và phân đoạn mạng
durationMinutes: 35
objective: Đọc luồng định tuyến và xác định ranh giới mạng.
relatedLabIds:
  - private-content
order: 50
---

## Đọc mạng từ bảng định tuyến

VPC là ranh giới mạng theo Region. Subnet nằm trong một Availability Zone. Với IPv4, subnet có tuyến đến Internet Gateway được gọi là public. Để một instance kết nối trực tiếp với Internet, còn cần địa chỉ IPv4 public phù hợp và quy tắc bảo mật cho luồng. NAT Gateway public hỗ trợ kết nối IPv4 đi ra từ private subnet.

## Tình huống thiết kế

Đặt ALB public ở hai AZ, ứng dụng trong private subnet, database trong subnet riêng. Chỉ cho ứng dụng nhận cổng phục vụ từ security group của ALB. Kiểm tra tuyến của từng subnet khi xác định luồng đến Internet hoặc dịch vụ AWS.

## Tự kiểm tra

Một instance ở public subnet chỉ có IPv4 private. Tuyến Internet Gateway một mình chưa đủ để instance kết nối IPv4 trực tiếp với Internet.

## Đọc thêm

- [vntechies · 04-networking-services.md](https://github.com/vntechies/aws-saa-c03/blob/7a34fba607ced8b279535da2e2982e8bcb80766c/04-networking-services.md)
- [vntechies · B-bao-mat-compliance.md](https://github.com/vntechies/aws-saa-c03/blob/7a34fba607ced8b279535da2e2982e8bcb80766c/B-bao-mat-compliance.md)
- [Tài liệu AWS](https://docs.aws.amazon.com/vpc/latest/userguide/VPC_Route_Tables.html)
