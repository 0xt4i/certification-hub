---
title: Resource policies và truy cập cross-account
durationMinutes: 30
objective: Thiết kế truy cập giữa các account mà không chia sẻ access key.
relatedLabIds:
  - private-content
order: 40
---

## Phân biệt hai phía của quyền

Khi dùng cross-account role, tài khoản đích định nghĩa trust policy và quyền của role. Principal nguồn cần quyền đảm nhận role. Sau khi nhận phiên, các thao tác được đánh giá theo quyền của phiên và policy áp dụng cho tài nguyên. Tài nguyên hỗ trợ resource policy, như bucket S3, có thể cấp quyền trực tiếp cho principal tài khoản khác khi cả hai phía được cấu hình phù hợp.

## Tình huống thiết kế

Tài khoản phân tích đọc bản xuất dữ liệu trong tài khoản sản xuất. Tạo role chỉ đọc đúng prefix, giới hạn trust cho role phân tích xác định và kiểm tra quyền liên quan trên khóa KMS nếu object dùng SSE-KMS.

## Tự kiểm tra

`AssumeRole` thành công nhưng đọc object bị từ chối. Kiểm tra quyền của role, bucket policy và quyền giải mã trên KMS trước khi đổi mô hình truy cập.

## Đọc thêm

- [vntechies · B-bao-mat-compliance.md](https://github.com/vntechies/aws-saa-c03/blob/7a34fba607ced8b279535da2e2982e8bcb80766c/B-bao-mat-compliance.md)
- [vntechies · 06-management-governance.md](https://github.com/vntechies/aws-saa-c03/blob/7a34fba607ced8b279535da2e2982e8bcb80766c/06-management-governance.md)
- [Tài liệu AWS](https://docs.aws.amazon.com/IAM/latest/UserGuide/tutorial_cross-account-with-roles.html)
