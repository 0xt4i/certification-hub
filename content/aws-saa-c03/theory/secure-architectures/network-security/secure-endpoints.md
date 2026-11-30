---
title: Security Groups, Network ACLs và VPC endpoints
durationMinutes: 35
objective: Phân biệt kiểm soát stateful/stateless và truy cập dịch vụ riêng.
relatedLabIds:
  - private-content
order: 60
---

## Chọn lớp kiểm soát

Security group lọc theo tài nguyên hoặc interface, chỉ có quy tắc cho phép và tự cho phép luồng trả lời hợp lệ. Network ACL lọc tại subnet, có cả allow và deny, xét theo thứ tự và yêu cầu cấu hình hai chiều. Endpoint cho phép truy cập dịch vụ được hỗ trợ qua đường dẫn riêng.

## Tình huống thiết kế

Các worker trong private subnet đọc S3. Đánh giá gateway endpoint cho S3 và cập nhật route table cần dùng. Với dịch vụ hỗ trợ interface endpoint, kiểm tra DNS riêng, security group của các interface và chi phí endpoint. Quyền IAM vẫn cần được đánh giá.

## Tự kiểm tra

Nếu ACL cho phép request đến cổng dịch vụ nhưng chặn luồng trả lời, kết nối có thể thất bại dù security group đã cho phép.

## Đọc thêm

- [vntechies · 04-networking-services.md](https://github.com/vntechies/aws-saa-c03/blob/7a34fba607ced8b279535da2e2982e8bcb80766c/04-networking-services.md)
- [vntechies · Q-service-comparisons.md](https://github.com/vntechies/aws-saa-c03/blob/7a34fba607ced8b279535da2e2982e8bcb80766c/Q-service-comparisons.md)
- [Tài liệu AWS](https://docs.aws.amazon.com/vpc/latest/privatelink/what-is-privatelink.html)
