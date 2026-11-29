---
title: Least privilege và temporary credentials
durationMinutes: 25
objective: Chọn quyền tối thiểu và credentials ngắn hạn cho workload.
relatedLabIds: []
order: 20
---

## Khoanh quyền theo công việc

Liệt kê thao tác thực tế, tài nguyên cụ thể và điều kiện chấp nhận trước khi viết policy. Tách role giữa các workload và môi trường. Dùng AWS STS qua role để có phiên ngắn hạn, rồi rà soát quyền chưa dùng bằng IAM Access Analyzer và thông tin sử dụng quyền.

## Tình huống thiết kế

Lambda xuất báo cáo chỉ ghi vào prefix báo cáo. Cấp quyền ghi cho execution role, giới hạn theo ARN và thêm quyền KMS cần thiết nếu cấu hình khóa yêu cầu. Khi bổ sung tính năng đọc, xác nhận đúng API cần dùng trước khi mở rộng quyền.

## Tự kiểm tra

Một tác vụ chỉ ghi vào bucket có cần policy `s3:*` trên toàn tài khoản không? Quyền ghi đúng thao tác và đúng prefix đáp ứng yêu cầu với phạm vi nhỏ hơn.

## Đọc thêm

- [vntechies · 05-security-services.md](https://github.com/vntechies/aws-saa-c03/blob/7a34fba607ced8b279535da2e2982e8bcb80766c/05-security-services.md)
- [vntechies · B-bao-mat-compliance.md](https://github.com/vntechies/aws-saa-c03/blob/7a34fba607ced8b279535da2e2982e8bcb80766c/B-bao-mat-compliance.md)
- [Tài liệu AWS](https://docs.aws.amazon.com/IAM/latest/UserGuide/best-practices.html)
