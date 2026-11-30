---
title: Secrets, logging và bảo vệ ứng dụng
durationMinutes: 35
objective: Chọn nơi lưu secrets và dịch vụ giám sát/phòng vệ phù hợp.
relatedLabIds:
  - private-content
order: 80
---

## Chọn dịch vụ theo loại kiểm soát

Secrets Manager phù hợp với secrets cần vòng đời và luân chuyển. Systems Manager Parameter Store hữu ích cho cấu hình, có kiểu SecureString cho giá trị cần mã hóa. CloudTrail ghi nhận hoạt động API theo cấu hình, còn CloudWatch tập trung metrics, log và cảnh báo. AWS WAF lọc yêu cầu web ở lớp ứng dụng.

## Tình huống thiết kế

Ứng dụng lấy thông tin kết nối database khi chạy bằng execution role có quyền hẹp. Thiết kế quy trình luân chuyển và kiểm tra lại khả năng kết nối. Ghi log lỗi mà không ghi password hay token.

## Tự kiểm tra

Để điều tra ai thay đổi bucket policy, tra sự kiện quản trị CloudTrail. Để cảnh báo khi tỷ lệ HTTP 5xx tăng, dùng CloudWatch với metric phù hợp.

## Đọc thêm

- [vntechies · 05-security-services.md](https://github.com/vntechies/aws-saa-c03/blob/7a34fba607ced8b279535da2e2982e8bcb80766c/05-security-services.md)
- [vntechies · 06-management-governance.md](https://github.com/vntechies/aws-saa-c03/blob/7a34fba607ced8b279535da2e2982e8bcb80766c/06-management-governance.md)
- [vntechies · 13-other-services.md](https://github.com/vntechies/aws-saa-c03/blob/7a34fba607ced8b279535da2e2982e8bcb80766c/13-other-services.md)
- [Tài liệu AWS](https://docs.aws.amazon.com/secretsmanager/latest/userguide/intro.html)
