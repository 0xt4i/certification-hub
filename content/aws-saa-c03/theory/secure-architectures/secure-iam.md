---
title: 'IAM: users, groups, roles và policies'
durationMinutes: 40
objective: Phân biệt principal, identity policy và resource policy.
relatedLabIds:
  - private-content
order: 10
---

## Từ danh tính đến quyết định cấp quyền

AWS xác định **principal** gửi yêu cầu rồi đánh giá quyền theo thao tác, tài nguyên và ngữ cảnh. IAM user là danh tính trong tài khoản. IAM group gom các user để áp dụng chung quyền. Người dùng liên kết hoặc ứng dụng có thể đảm nhận IAM role để lấy thông tin xác thực tạm thời.

Policy biểu diễn quyền bằng JSON. Đọc từng statement theo `Effect`, `Action`, `Resource` và `Condition` nếu có. Resource policy hoặc trust policy chỉ ra principal được áp dụng. Identity policy gắn vào user, group hoặc role. Trust policy xác định ai có thể đảm nhận role, còn permissions policy xác định phiên role được làm gì.

## Tình huống thiết kế

Một dịch vụ tạo hóa đơn trên EC2 chỉ cần tải mẫu từ một prefix S3. Gắn role vào EC2 và cấp `s3:GetObject` trên đúng prefix. Dùng IAM Identity Center để cấp quyền vận hành cho đội ngũ. Giữ tài khoản root cho các thao tác cần root.

## Tự kiểm tra

Role được phép đọc mẫu, nhưng bucket policy có `Deny` tường minh áp dụng cho yêu cầu đó. Kết quả là AWS từ chối. Khi đánh giá ca thực tế, kiểm tra thêm những lớp giới hạn như permissions boundary và SCP nếu có.

## Đọc thêm

- [vntechies · 05-security-services.md](https://github.com/vntechies/aws-saa-c03/blob/7a34fba607ced8b279535da2e2982e8bcb80766c/05-security-services.md)
- [vntechies · B-bao-mat-compliance.md](https://github.com/vntechies/aws-saa-c03/blob/7a34fba607ced8b279535da2e2982e8bcb80766c/B-bao-mat-compliance.md)
- [Tài liệu AWS](https://docs.aws.amazon.com/IAM/latest/UserGuide/reference_policies_evaluation-logic.html)
- [Đề cương bốn miền kiến thức SAA-C03 của AWS](https://docs.aws.amazon.com/aws-certification/latest/solutions-architect-associate-03.html)
- [vntechies · Lộ trình ôn tập](https://github.com/vntechies/aws-saa-c03/blob/7a34fba607ced8b279535da2e2982e8bcb80766c/README.md)
