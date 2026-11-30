---
title: MFA, federation và IAM Identity Center
durationMinutes: 30
objective: Nhận diện các cách cấp quyền truy cập cho người dùng và workforce.
relatedLabIds: []
order: 30
---

## Tập trung quyền cho nhân sự

Federation cho phép dùng danh tính từ hệ thống hiện có để lấy phiên AWS tạm thời. IAM Identity Center quản lý quyền của nhân sự vào nhiều tài khoản thông qua nhóm và permission sets. MFA tăng mức bảo vệ đăng nhập. Kiểm tra quy định MFA tại nhà cung cấp danh tính nếu tổ chức dùng hệ thống danh tính bên ngoài.

## Tình huống thiết kế

Đội phát triển có quyền vận hành ở môi trường thử nghiệm và chỉ đọc ở production. Gán các permission set tương ứng vào nhóm, bật MFA theo cấu hình danh tính và kiểm tra đường vào của nhân sự khi đổi đội.

## Tự kiểm tra

Ứng dụng cho khách hàng cần đăng nhập với tài khoản của họ. Đánh giá Amazon Cognito cho danh tính khách hàng. IAM Identity Center phù hợp với truy cập của nhân sự.

## Đọc thêm

- [vntechies · 05-security-services.md](https://github.com/vntechies/aws-saa-c03/blob/7a34fba607ced8b279535da2e2982e8bcb80766c/05-security-services.md)
- [vntechies · 06-management-governance.md](https://github.com/vntechies/aws-saa-c03/blob/7a34fba607ced8b279535da2e2982e8bcb80766c/06-management-governance.md)
- [Tài liệu AWS](https://docs.aws.amazon.com/singlesignon/latest/userguide/what-is.html)
